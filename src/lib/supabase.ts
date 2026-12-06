import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PRICE, type ProductCategory } from '../config/store';
import type { Product } from '../types/product';

export const PRODUCT_IMAGES_BUCKET = 'product-images';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  price?: number | string | null;
  images: string[] | null;
  active: boolean;
  sold_out: boolean;
  low_stock?: boolean | null;
  featured_order: number | null;
  created_at: string;
}

export function mapRowToProduct(row: ProductRow): Product {
  const numericPrice =
    typeof row.price === 'number'
      ? row.price
      : typeof row.price === 'string'
        ? Number.parseFloat(row.price)
        : Number.NaN;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    description: row.description ?? '',
    price: Number.isFinite(numericPrice) && numericPrice > 0 ? numericPrice : PRICE,
    images: Array.isArray(row.images) ? row.images : [],
    active: Boolean(row.active),
    soldOut: Boolean(row.sold_out),
    lowStock: Boolean(row.low_stock),
    featuredOrder: typeof row.featured_order === 'number' ? row.featured_order : 0,
    createdAt: row.created_at,
  };
}
