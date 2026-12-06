import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Heart, ShoppingBag } from 'lucide-react';

export type StoreToastKind = 'favorite' | 'bag' | 'info';

interface StoreToastMessage {
  id: string;
  text: string;
  kind: StoreToastKind;
}

interface StoreToastContextValue {
  showToast: (text: string, kind?: StoreToastKind) => void;
}

const StoreToastContext = createContext<StoreToastContextValue | null>(null);

export function StoreToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<StoreToastMessage | null>(null);
  const timerRef = useRef<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const showToast = useCallback(
    (text: string, kind: StoreToastKind = 'info') => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToast({ id, text, kind });
      timerRef.current = window.setTimeout(() => {
        setToast(null);
        timerRef.current = null;
      }, 2400);
    },
    []
  );

  return (
    <StoreToastContext.Provider value={{ showToast }}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4 sm:top-22"
      >
        <AnimatePresence mode="wait">
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.2, ease: 'easeOut' }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-gold/50 bg-olive px-4 py-2.5 text-sm font-medium text-cream-light shadow-[var(--shadow-sheet)]"
            >
              {toast.kind === 'favorite' ? (
                <Heart
                  className="h-4 w-4 shrink-0 text-gold"
                  strokeWidth={2}
                  fill="currentColor"
                />
              ) : toast.kind === 'bag' ? (
                <ShoppingBag className="h-4 w-4 shrink-0 text-gold" strokeWidth={2} />
              ) : (
                <Check className="h-4 w-4 shrink-0 text-gold" strokeWidth={2.2} />
              )}
              <span>{toast.text}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </StoreToastContext.Provider>
  );
}

export function useStoreToast(): StoreToastContextValue {
  const ctx = useContext(StoreToastContext);
  if (!ctx) {
    throw new Error('useStoreToast must be used within StoreToastProvider');
  }
  return ctx;
}
