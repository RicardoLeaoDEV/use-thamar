import { useCallback, useEffect, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/products';
import {
  isSupabaseConfigured,
  mapRowToProduct,
  supabase,
  type ProductRow,
} from '../lib/supabase';
import type { Product } from '../types/product';

export function sortProducts(list: Product[]): Product[] {
  return [...list].sort((a, b) => {
    const orderDiff = (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

interface UseProductsOptions {
  includeInactive?: boolean;
}

export function useProducts(options: UseProductsOptions = {}) {
  const { includeInactive = false } = options;
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);

    if (!isSupabaseConfigured || !supabase) {
      const seed = includeInactive
        ? INITIAL_PRODUCTS
        : INITIAL_PRODUCTS.filter((item) => item.active);
      setProducts(sortProducts(seed));
      setUsingFallback(true);
      setLoading(false);
      return;
    }

    try {
      let query = supabase
        .from('products')
        .select('*')
        .order('featured_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (!includeInactive) {
        query = query.eq('active', true);
      }

      const { data, error } = await query;

      if (error || !data) {
        throw error ?? new Error('No product data returned');
      }

      const mapped = (data as ProductRow[]).map(mapRowToProduct);
      setProducts(sortProducts(mapped));
      setUsingFallback(false);
    } catch {
      // Silent fallback to local initial catalog so storefront always loads
      const seed = includeInactive
        ? INITIAL_PRODUCTS
        : INITIAL_PRODUCTS.filter((item) => item.active);
      setProducts(sortProducts(seed));
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, [includeInactive]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    usingFallback,
    refetch: fetchProducts,
    setProducts,
  };
}
