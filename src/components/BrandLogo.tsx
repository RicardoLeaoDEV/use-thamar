import { STORE_BRAND } from '../config/store';

type BrandLogoSize = 'sm' | 'md' | 'lg' | 'xl';

interface BrandLogoProps {
  size?: BrandLogoSize;
  className?: string;
  alt?: string;
}

const SIZE_CLASSES: Record<BrandLogoSize, string> = {
  sm: 'h-10 w-10 sm:h-11 sm:w-11 ring-2 ring-surface/90 shadow-[0_4px_12px_rgba(47,69,56,0.14)]',
  md: 'h-16 w-16 ring-2 ring-surface/90 shadow-[0_8px_20px_rgba(47,69,56,0.15)]',
  lg: 'h-22 w-22 sm:h-24 sm:w-24 ring-[3px] ring-surface/90 shadow-[0_10px_26px_rgba(47,69,56,0.16)]',
  xl: 'h-26 w-26 sm:h-32 sm:w-32 ring-4 ring-surface/90 shadow-[0_14px_34px_rgba(47,69,56,0.17)]',
};

/**
 * Circular boutique medallion logo (`logo1.png`) framed with a subtle double ring
 * and soft botanical drop shadow so it stands out cleanly against any surface.
 */
export function BrandLogo({
  size = 'md',
  className = '',
  alt = `Logo ${STORE_BRAND.name}`,
}: BrandLogoProps) {
  return (
    <img
      src={STORE_BRAND.primaryLogo}
      alt={alt}
      width={96}
      height={96}
      decoding="async"
      draggable={false}
      className={`shrink-0 rounded-full object-cover outline outline-1 outline-gold/30 select-none ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
