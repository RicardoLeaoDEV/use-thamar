import type { Product } from '../types/product';

/**
 * Generates a URL-safe, accent-free lowercase slug from a product name.
 */
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

/**
 * Checks whether a slug is already used by another product.
 */
export function isSlugTaken(
  slug: string,
  products: Product[],
  ignoreProductId?: string
): boolean {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return false;
  return products.some(
    (product) =>
      product.id !== ignoreProductId &&
      product.slug.toLowerCase() === normalized
  );
}

/**
 * Returns a unique slug by appending `-2`, `-3`, etc. when collisions exist.
 */
export function ensureUniqueSlug(
  baseSlug: string,
  products: Product[],
  ignoreProductId?: string
): string {
  const clean = slugify(baseSlug) || 'produto';
  if (!isSlugTaken(clean, products, ignoreProductId)) {
    return clean;
  }

  let counter = 2;
  while (isSlugTaken(`${clean}-${counter}`, products, ignoreProductId)) {
    counter += 1;
  }
  return `${clean}-${counter}`;
}
