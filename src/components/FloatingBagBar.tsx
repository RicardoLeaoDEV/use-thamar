import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '../config/store';
import { useBag } from '../context/BagContext';

/**
 * Sticky thumb-reachable mobile bag bar with iPhone safe-area support.
 */
export function FloatingBagBar() {
  const { totalItems, subtotal, isOpen, openBag } = useBag();
  const prefersReducedMotion = useReducedMotion();
  const visible = totalItems > 0 && !isOpen;
  const itemsLabel = totalItems === 1 ? '1 item' : `${totalItems} itens`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { y: 96, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { y: 96, opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.12 : 0.24,
            ease: 'easeOut',
          }}
          className="fixed inset-x-0 bottom-0 z-40 px-4 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:hidden"
        >
          <button
            type="button"
            onClick={openBag}
            className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-olive px-4 py-3 text-cream-light shadow-[var(--shadow-sheet)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.99] cursor-pointer"
            aria-label={`Ver sacola • ${itemsLabel} • ${formatCurrency(subtotal)}`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/12 text-gold">
                <ShoppingBag className="h-4.5 w-4.5" strokeWidth={1.9} />
              </span>
              <span className="truncate text-sm font-semibold text-cream-light">
                Ver sacola &bull; {itemsLabel} &bull; {formatCurrency(subtotal)}
              </span>
            </div>

            <ChevronRight
              className="h-4.5 w-4.5 shrink-0 text-gold"
              strokeWidth={2.2}
            />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
