import { PRODUCT_IMAGES_BUCKET } from '../lib/supabase';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB before compression
export const MAX_IMAGE_DIMENSION = 1200; // Longest side in px
export const WEBP_QUALITY = 0.85;

export function validateImageFile(file: File): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return `"${file.name}": formato inválido. Use JPG, PNG ou WebP.`;
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return `"${file.name}": imagem maior que 10 MB.`;
  }

  return null;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Não foi possível ler a imagem "${file.name}".`));
    };

    img.src = objectUrl;
  });
}

/**
 * Resizes an image in the browser (longest side <= 1200px, preserving aspect ratio)
 * and encodes it as WebP (quality 0.85) via HTML5 Canvas.
 */
export async function processImageToWebP(file: File): Promise<Blob> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const img = await loadImageElement(file);
  const { naturalWidth, naturalHeight } = img;

  let targetWidth = naturalWidth;
  let targetHeight = naturalHeight;

  if (
    naturalWidth > MAX_IMAGE_DIMENSION ||
    naturalHeight > MAX_IMAGE_DIMENSION
  ) {
    if (naturalWidth >= naturalHeight) {
      targetWidth = MAX_IMAGE_DIMENSION;
      targetHeight = Math.round(
        (naturalHeight * MAX_IMAGE_DIMENSION) / naturalWidth
      );
    } else {
      targetHeight = MAX_IMAGE_DIMENSION;
      targetWidth = Math.round(
        (naturalWidth * MAX_IMAGE_DIMENSION) / naturalHeight
      );
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, targetWidth);
  canvas.height = Math.max(1, targetHeight);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Não foi possível inicializar o Canvas para processar a imagem.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((result) => resolve(result), 'image/webp', WEBP_QUALITY);
  });

  if (!blob) {
    throw new Error(`Falha ao converter "${file.name}" para WebP.`);
  }

  return blob;
}

/**
 * Extracts the storage object path inside the `product-images` bucket from a
 * Supabase public URL (ignoring any cache-busting query string like `?v=...`).
 * Returns `null` for local static assets such as `/produtos/...`.
 */
export function extractStoragePathFromPublicUrl(url: string): string | null {
  if (!url || url.startsWith('/')) return null;

  try {
    const parsed = new URL(url);
    const marker = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;
    const rawPath = parsed.pathname.slice(idx + marker.length);
    return decodeURIComponent(rawPath);
  } catch {
    return null;
  }
}
