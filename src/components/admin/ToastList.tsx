import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  type: 'success' | 'error';
  message: string;
}

interface ToastListProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastList({ toasts, onDismiss }: ToastListProps) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 left-4 z-[60] flex flex-col items-end gap-2.5 sm:left-auto sm:w-full sm:max-w-sm"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            role="status"
            className={`pointer-events-auto flex w-full items-start gap-3 rounded-2xl border p-3.5 text-sm shadow-[var(--shadow-sheet)] ${
              toast.type === 'success'
                ? 'border-olive/20 bg-olive text-cream'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2
                className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold"
                strokeWidth={2}
              />
            ) : (
              <AlertCircle
                className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red-600"
                strokeWidth={2}
              />
            )}
            <p className="flex-1 text-xs leading-relaxed font-medium sm:text-sm">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                toast.type === 'success'
                  ? 'text-cream/80 hover:bg-white/10 hover:text-cream'
                  : 'text-red-700 hover:bg-red-100'
              }`}
              aria-label="Fechar aviso"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
