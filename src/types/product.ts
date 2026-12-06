import type { ProductCategory } from '../config/store';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  images: string[];
  active: boolean;
  soldOut: boolean;
  lowStock: boolean;
  featuredOrder: number;
  createdAt: string;
}
