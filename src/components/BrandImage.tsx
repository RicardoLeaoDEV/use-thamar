import { useLayoutEffect, useRef, useState } from 'react';
import { STORE_BRAND } from '../config/store';

interface BrandImageProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  blendMultiply?: boolean;
  width?: number;
  height?: number;
}

/**
 * Displays a product or store image with an aspect-safe skeleton while loading,
 * optional `mix-blend-multiply` integration on cream/off-white card surfaces,
 * and automatic fallback to the USE THAMAR logo if loading fails.
 */
export function BrandImage({
  src,
  alt,
  className = '',
  imgClassName = 'h-full w-full object-contain',
  loading = 'lazy',
  blendMultiply = true,
  width = 600,
  height = 600,
}: BrandImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [hasError, setHasError] = useState(!src);
  const [isLoaded, setIsLoaded] = useState(false);

  useLayoutEffect(() => {
    setHasError(!src);
    if (!src) {
      setIsLoaded(false);
      return;
    }
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-cream p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <img
          src={STORE_BRAND.primaryLogo}
          alt={STORE_BRAND.name}
          width={96}
          height={96}
          loading="lazy"
          decoding="async"
          className="h-1/2 max-h-24 w-auto rounded-full shadow-[var(--shadow-card)] ring-1 ring-border/80 select-none"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-surface ${className}`}>
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-cream-soft/80"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`${imgClassName} ${
          blendMultiply ? 'mix-blend-multiply' : ''
        } transition-opacity duration-200 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
