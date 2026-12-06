import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useBag } from '../context/BagContext';

export function BackToTopButton() {
  const { totalItems, isOpen: isBagOpen } = useBag();
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 700);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (isBagOpen) return null;

  const bottomOffsetClass =
    totalItems > 0 ? 'bottom-24 sm:bottom-6' : 'bottom-5 md:bottom-6';

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: prefersReducedMotion ? 'auto' : 'smooth',
            })
          }
          aria-label="Voltar ao topo da página"
          title="Voltar ao topo"
          className={`fixed left-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-gold/55 bg-surface/95 text-olive shadow-[var(--shadow-card-hover)] backdrop-blur-sm transition-colors hover:border-olive hover:bg-olive hover:text-cream-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-95 cursor-pointer md:left-6 ${bottomOffsetClass}`}
        >
          <ArrowUp className="h-4.5 w-4.5" strokeWidth={2} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
