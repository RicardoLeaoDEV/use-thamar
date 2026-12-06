/**
 * Parses a product asset filename matching `slug[-N].ext`.
 * Strips the optional numeric suffix `-N` to determine the canonical product slug
 * and returns a numeric sort order so multiple photos of the same product
 * are consistently ordered (e.g., no suffix -> 0, `-1` -> 1, `-2` -> 2).
 */
export function parseProductImageFilename(filename: string): {
  slug: string;
  order: number;
} {
  const baseName = filename.split('/').pop() ?? filename;
  const withoutExt = baseName.replace(/\.[^.]+$/, '');
  const match = withoutExt.match(/^(.*?)(?:-(\d+))$/);

  if (match) {
    return {
      slug: match[1],
      order: Number.parseInt(match[2], 10),
    };
  }

  return {
    slug: withoutExt,
    order: 0,
  };
}

/**
 * Groups product image paths by canonical slug (ignoring optional `-N` suffix),
 * sorted ascending by image order and capped at 4 photos per product.
 */
export function groupProductImages(
  filenames: readonly string[],
  basePath = '/produtos'
): Record<string, string[]> {
  const grouped = new Map<string, Array<{ path: string; order: number }>>();

  for (const filename of filenames) {
    const { slug, order } = parseProductImageFilename(filename);
    const normalizedPath = filename.startsWith('/')
      ? filename
      : `${basePath}/${filename}`;
    const list = grouped.get(slug) ?? [];
    list.push({ path: normalizedPath, order });
    grouped.set(slug, list);
  }

  const result: Record<string, string[]> = {};
  for (const [slug, items] of grouped.entries()) {
    items.sort((a, b) => a.order - b.order);
    result[slug] = items.slice(0, 4).map((item) => item.path);
  }

  return result;
}
