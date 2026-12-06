import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
  type PanInfo,
} from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  X,
} from 'lucide-react';
import { formatCurrency, PRICE, STORE_BRAND } from '../config/store';
import { useBag } from '../context/BagContext';
import { useFavorites } from '../context/FavoritesContext';
import { useStoreToast } from '../context/StoreToastContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import type { Product } from '../types/product';
import { BrandImage } from './BrandImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const { addItem, updateQuantity, getItemQuantity } = useBag();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useStoreToast();
  const prefersReducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(dialogRef, Boolean(product));
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : true
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSheetDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 90 || info.velocity.y > 500) {
      onClose();
    }
  };

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [draftQuantity, setDraftQuantity] = useState(1);
  const [shareCopied, setShareCopied] = useState(false);

  const inBagQuantity = product ? getItemQuantity(product.id) : 0;
  const unitPrice = product?.price ?? PRICE;

  useEffect(() => {
    setActiveImageIndex(0);
    setDraftQuantity(1);
    setShareCopied(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  const images = product?.images ?? [];
  const hasMultipleImages = images.length >= 2;
  const favorited = product ? isFavorite(product.id) : false;

  const handlePrevImage = () => {
    if (!hasMultipleImages) return;
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    if (!hasMultipleImages) return;
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleToggleFavorite = () => {
    if (!product) return;
    const nextFavorited = !favorited;
    toggleFavorite(product.id);
    showToast(
      nextFavorited ? 'Adicionado aos favoritos' : 'Removido dos favoritos',
      nextFavorited ? 'favorite' : 'info'
    );
  };

  const handleShareProduct = async () => {
    if (!product) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#produto-${encodeURIComponent(product.slug)}`;
    const shareText = `${product.name} por ${formatCurrency(unitPrice)} na ${STORE_BRAND.name}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} — ${STORE_BRAND.name}`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled native share sheet
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2600);
  };

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 md:items-center md:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-olive/45 backdrop-blur-xs"
          />

          {/* Bottom sheet on mobile (drag handle to close) / Centered modal on desktop */}
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 24, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.98 }
            }
            drag={isMobile && !prefersReducedMotion ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={handleSheetDragEnd}
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.24,
              ease: 'easeOut',
            }}
            className="relative z-10 flex max-h-[90svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-border bg-surface shadow-[var(--shadow-sheet)] focus:outline-none md:max-h-[88vh] md:flex-row md:rounded-3xl"
          >
            {/* Mobile drag handle */}
            <div
              onPointerDown={(event) => {
                if (isMobile) dragControls.start(event);
              }}
              aria-hidden="true"
              className="flex shrink-0 cursor-grab touch-none justify-center pt-2.5 pb-1 active:cursor-grabbing md:hidden"
            >
              <span className="h-1.5 w-11 rounded-full bg-border" />
            </div>

            <button
              type="button"
              onClick={onClose}
              className="absolute top-2.5 right-2.5 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface/95 text-olive shadow-xs backdrop-blur-xs transition-all duration-150 hover:border-gold hover:bg-cream-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer sm:top-3 sm:right-3 sm:h-11 sm:w-11"
              aria-label="Fechar detalhes do produto"
            >
              <X className="h-5 w-5" strokeWidth={1.8} />
            </button>

            {/* Gallery column — compact height on mobile so details + CTA stay visible */}
            <div className="relative flex shrink-0 flex-col justify-between border-b border-border/70 bg-surface md:w-1/2 md:border-r md:border-b-0">
              <div className="relative h-48 w-full bg-surface sm:h-56 md:h-auto md:aspect-square">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={images[activeImageIndex] ?? activeImageIndex}
                    initial={prefersReducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0.08 : 0.16, ease: 'easeOut' }}
                    className="h-full w-full"
                  >
                    <BrandImage
                      src={images[activeImageIndex]}
                      alt={`${product.name} — ${product.category}`}
                      className="h-full w-full"
                      imgClassName={`h-full w-full object-contain p-3 sm:p-4 md:p-6 ${
                        product.soldOut ? 'opacity-60 grayscale-[20%]' : ''
                      }`}
                      loading="eager"
                    />
                  </motion.div>
                </AnimatePresence>

                {product.soldOut ? (
                  <span className="absolute top-3 left-3 rounded-full bg-olive/90 px-3 py-1 text-xs font-semibold tracking-wide text-cream-light uppercase">
                    Esgotado
                  </span>
                ) : (
                  product.lowStock && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-gold-soft/95 px-2.5 py-1 text-xs font-semibold text-olive shadow-xs">
                      <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                      Últimas unidades
                    </span>
                  )
                )}

                {hasMultipleImages && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      className="absolute top-1/2 left-2.5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-olive shadow-xs transition-all duration-150 hover:border-gold hover:bg-cream-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer sm:h-11 sm:w-11"
                      aria-label="Foto anterior"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      className="absolute top-1/2 right-2.5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-olive shadow-xs transition-all duration-150 hover:border-gold hover:bg-cream-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer sm:h-11 sm:w-11"
                      aria-label="Próxima foto"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {hasMultipleImages && (
                <div className="flex items-center justify-center gap-2 border-t border-border/60 bg-cream/60 px-4 py-2.5">
                  {images.map((imageUrl, idx) => (
                    <button
                      key={imageUrl}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`h-12 w-12 overflow-hidden rounded-xl border-2 bg-surface p-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer sm:h-14 sm:w-14 ${
                        idx === activeImageIndex
                          ? 'border-gold shadow-xs'
                          : 'border-transparent opacity-65 hover:opacity-100'
                      }`}
                      aria-label={`Ver foto ${idx + 1} de ${product.name}`}
                    >
                      <BrandImage
                        src={imageUrl}
                        alt={`${product.name} — foto ${idx + 1}`}
                        className="h-full w-full"
                        imgClassName="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info & sticky action column */}
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 overflow-y-auto px-4 pt-3.5 pb-4 sm:px-6 sm:pt-5 md:p-7">
                <span className="inline-flex w-fit items-center rounded-full bg-cream-soft px-2.5 py-0.5 text-xs font-semibold text-olive-muted">
                  {product.category}
                </span>

                <h2
                  id="product-modal-title"
                  className="mt-2 font-serif text-xl leading-snug font-semibold text-olive sm:text-2xl md:text-3xl"
                >
                  {product.name}
                </h2>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-olive sm:text-2xl">
                      {formatCurrency(unitPrice)}
                    </span>
                    {unitPrice === PRICE && (
                      <span className="rounded-full border border-gold/45 bg-gold-soft px-2.5 py-0.5 text-xs font-semibold text-olive">
                        Preço único
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <motion.button
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
                      onClick={handleToggleFavorite}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer sm:h-11 sm:w-11 ${
                        favorited
                          ? 'border-gold/70 bg-gold-soft text-gold'
                          : 'border-border bg-cream/70 text-olive-muted hover:border-gold hover:text-olive'
                      }`}
                      aria-label={
                        favorited
                          ? `Remover ${product.name} dos favoritos`
                          : `Adicionar ${product.name} aos favoritos`
                      }
                      aria-pressed={favorited}
                    >
                      <Heart
                        className="h-4.5 w-4.5"
                        strokeWidth={1.9}
                        fill={favorited ? 'currentColor' : 'none'}
                      />
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => void handleShareProduct()}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer sm:min-h-[44px] sm:px-4 sm:text-sm ${
                        shareCopied
                          ? 'border-olive bg-olive text-cream-light'
                          : 'border-border bg-cream/70 text-olive-muted hover:border-gold hover:text-olive'
                      }`}
                      aria-label={`Compartilhar link de ${product.name}`}
                    >
                      {shareCopied ? (
                        <>
                          <Check
                            className="h-4 w-4 text-gold"
                            strokeWidth={2.2}
                          />
                          <span>Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="h-4 w-4" strokeWidth={1.8} />
                          <span>Compartilhar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="my-3 h-px bg-border/80 sm:my-4" />

                <p className="text-sm leading-relaxed text-olive-muted">
                  {product.description}
                </p>

                {inBagQuantity > 0 && !product.soldOut && (
                  <div className="mt-3.5 flex items-center justify-between rounded-xl border border-gold/40 bg-gold-soft/75 px-3.5 py-2 text-xs text-olive sm:text-sm">
                    <span>
                      Na sua sacola: <strong>{inBagQuantity}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(product.id, inBagQuantity - 1)
                      }
                      className="text-xs font-semibold underline underline-offset-2 hover:text-olive-hover cursor-pointer"
                    >
                      Remover 1
                    </button>
                  </div>
                )}
              </div>

              {/* Sticky bottom action bar so CTA is always visible on mobile */}
              <div className="shrink-0 border-t border-border/80 bg-surface px-4 pt-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:px-6 md:px-7 md:pb-6">
                {product.soldOut ? (
                  <button
                    type="button"
                    disabled
                    className="flex min-h-[46px] w-full items-center justify-center rounded-xl border border-border bg-cream-soft px-4 text-sm font-semibold text-olive-muted opacity-80 cursor-not-allowed"
                  >
                    Avise-me no WhatsApp
                  </button>
                ) : (
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="flex min-h-[46px] items-center rounded-xl border border-border bg-cream-soft p-1">
                      <button
                        type="button"
                        onClick={() =>
                          setDraftQuantity((q) => Math.max(1, q - 1))
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-olive transition-all duration-150 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer sm:h-10 sm:w-10"
                        aria-label="Reduzir quantidade"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-7 text-center text-sm font-bold text-olive sm:w-8">
                        {draftQuantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDraftQuantity((q) => q + 1)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-olive transition-all duration-150 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer sm:h-10 sm:w-10"
                        aria-label="Aumentar quantidade"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addItem(product, draftQuantity);
                        setDraftQuantity(1);
                      }}
                      className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-olive px-4 text-sm font-semibold text-cream-light transition-colors hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.99] cursor-pointer sm:px-5"
                    >
                      <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                      <span className="truncate">
                        Adicionar &bull;{' '}
                        {formatCurrency(draftQuantity * unitPrice)}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
