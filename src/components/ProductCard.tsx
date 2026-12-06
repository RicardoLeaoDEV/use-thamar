import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { formatCurrency, PRICE } from '../config/store';
import { useBag } from '../context/BagContext';
import { useFavorites } from '../context/FavoritesContext';
import { useStoreToast } from '../context/StoreToastContext';
import type { Product } from '../types/product';
import { BrandImage } from './BrandImage';

export type EditorialBadge = 'Novidade' | 'Mais vendido';

interface ProductCardProps {
  product: Product;
  index: number;
  onSelect: (product: Product) => void;
  editorialBadge?: EditorialBadge;
}

export function ProductCard({
  product,
  index,
  onSelect,
  editorialBadge,
}: ProductCardProps) {
  const { addItem, updateQuantity, getItemQuantity } = useBag();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showToast } = useStoreToast();
  const prefersReducedMotion = useReducedMotion();

  const [isHovered, setIsHovered] = useState(false);

  const quantity = getItemQuantity(product.id);
  const unitPrice = product.price ?? PRICE;
  const favorited = isFavorite(product.id);
  const hasMultipleImages = product.images.length >= 2;
  const activeImageIndex = hasMultipleImages && isHovered ? 1 : 0;
  const currentImage = product.images[activeImageIndex] ?? product.images[0];

  const handleToggleFavorite = () => {
    const nextFavorited = !favorited;
    toggleFavorite(product.id);
    showToast(
      nextFavorited ? 'Adicionado aos favoritos' : 'Removido dos favoritos',
      nextFavorited ? 'favorite' : 'info'
    );
  };

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.24,
        delay: prefersReducedMotion ? 0 : Math.min((index % 4) * 0.04, 0.14),
        ease: 'easeOut',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/70 hover:shadow-[var(--shadow-card-hover)]"
    >
      {/* Square 1:1 product photo with aspect-square to prevent layout shift */}
      <div className="relative aspect-square w-full overflow-hidden border-b border-border/60 bg-surface">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold cursor-pointer"
          aria-label={`Ver detalhes de ${product.name}`}
        >
          <BrandImage
            src={currentImage}
            alt={`${product.name} — ${product.category}`}
            className="h-full w-full"
            imgClassName={`h-full w-full object-contain p-3 transition-transform duration-300 sm:p-4 ${
              product.soldOut
                ? 'opacity-60 grayscale-[20%]'
                : 'group-hover:scale-[1.04]'
            }`}
          />
        </button>

        {/* Top-left availability / editorial badge */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-col items-start gap-1">
          {product.soldOut ? (
            <span className="rounded-full bg-olive/90 px-3 py-1 text-xs font-semibold tracking-wide text-cream-light uppercase backdrop-blur-xs">
              Esgotado
            </span>
          ) : product.lowStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/60 bg-gold-soft/95 px-2.5 py-1 text-xs font-semibold text-olive shadow-xs backdrop-blur-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Últimas unidades
            </span>
          ) : (
            editorialBadge && (
              <span className="rounded-full border border-gold/50 bg-gold-soft/95 px-2.5 py-1 text-xs font-semibold text-olive shadow-xs backdrop-blur-xs">
                {editorialBadge}
              </span>
            )
          )}
        </div>

        {/* Top-right Favorite button (>= 44px touch target + short heart animation) */}
        <motion.button
          type="button"
          whileTap={prefersReducedMotion ? undefined : { scale: 0.86 }}
          animate={
            favorited && !prefersReducedMotion
              ? { scale: [1, 1.2, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.22 }}
          onClick={handleToggleFavorite}
          aria-label={
            favorited
              ? `Remover ${product.name} dos favoritos`
              : `Adicionar ${product.name} aos favoritos`
          }
          aria-pressed={favorited}
          className={`absolute top-2 right-2 flex h-11 w-11 items-center justify-center rounded-full border shadow-xs backdrop-blur-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer ${
            favorited
              ? 'border-gold/70 bg-gold-soft text-gold'
              : 'border-border/80 bg-surface/90 text-olive-muted hover:border-gold hover:text-olive'
          }`}
        >
          <Heart
            className="h-4.5 w-4.5"
            strokeWidth={1.9}
            fill={favorited ? 'currentColor' : 'none'}
          />
        </motion.button>

        {/* Multi-image dot indicators (only when 2+ photos exist) */}
        {hasMultipleImages && (
          <div
            className="pointer-events-none absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-full bg-surface/85 px-2 py-1 backdrop-blur-xs"
            aria-hidden="true"
          >
            {product.images.map((_, dotIndex) => (
              <span
                key={dotIndex}
                className={`h-1.5 rounded-full transition-all ${
                  dotIndex === activeImageIndex
                    ? 'w-3.5 bg-gold'
                    : 'w-1.5 bg-olive/25'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <span className="inline-flex w-fit items-center rounded-full bg-cream-soft px-2.5 py-0.5 text-xs font-semibold text-olive-muted">
          {product.category}
        </span>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-2 line-clamp-2 text-left font-serif text-lg leading-snug font-semibold text-olive transition-colors hover:text-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-xl cursor-pointer"
        >
          {product.name}
        </button>

        {product.description && (
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-olive-muted">
            {product.description}
          </p>
        )}

        <div className="mt-auto pt-3.5">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <span className="text-lg font-bold text-olive sm:text-xl">
              {formatCurrency(unitPrice)}
            </span>
            {unitPrice === PRICE && (
              <span className="text-xs font-medium text-gold-dark">
                preço único
              </span>
            )}
          </div>

          {product.soldOut ? (
            <button
              type="button"
              disabled
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-border bg-cream-soft px-3 text-sm font-semibold text-olive-muted opacity-80 cursor-not-allowed"
            >
              Avise-me no WhatsApp
            </button>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              {quantity === 0 ? (
                <motion.button
                  key="add"
                  type="button"
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={{ duration: prefersReducedMotion ? 0.1 : 0.16, ease: 'easeOut' }}
                  onClick={() => addItem(product, 1)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-olive px-3 text-sm font-semibold text-cream-light transition-colors duration-200 hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-[0.98] cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.9} />
                  <span>Adicionar</span>
                </motion.button>
              ) : (
                <motion.div
                  key="stepper"
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                  transition={{ duration: prefersReducedMotion ? 0.1 : 0.16, ease: 'easeOut' }}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-olive/25 bg-cream-soft p-1"
                >
                  <button
                    type="button"
                    onClick={() => updateQuantity(product.id, quantity - 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface text-olive shadow-xs transition-all duration-150 hover:bg-olive hover:text-cream-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer"
                    aria-label={
                      quantity === 1
                        ? `Remover ${product.name} da sacola`
                        : `Diminuir quantidade de ${product.name}`
                    }
                  >
                    {quantity === 1 ? (
                      <Trash2 className="h-4 w-4" strokeWidth={1.9} />
                    ) : (
                      <Minus className="h-4 w-4" strokeWidth={2} />
                    )}
                  </button>
                  <span
                    className="text-sm font-bold text-olive"
                    aria-live="polite"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(product.id, quantity + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-olive text-cream-light shadow-xs transition-all duration-150 hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer"
                    aria-label={`Aumentar quantidade de ${product.name}`}
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </motion.article>
  );
}
