import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Search, ShoppingBag } from 'lucide-react';
import { STORE_BRAND } from '../config/store';
import { useBag } from '../context/BagContext';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  onGoToCatalog: () => void;
  onQuickSearch: () => void;
}

export function Header({ onGoToCatalog, onQuickSearch }: HeaderProps) {
  const { totalItems, lastAddedAt, openBag } = useBag();
  const prefersReducedMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCatalogClick = () => {
    onGoToCatalog();
    const target = document.getElementById('catalogo');
    target?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 w-full transition-all duration-200 ${
        scrolled
          ? 'border-b border-gold/35 bg-cream-light/85 shadow-[var(--shadow-card)] backdrop-blur-md'
          : 'border-b border-gold/20 bg-cream-light/92 backdrop-blur-sm'
      }`}
    >
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 transition-all duration-200 sm:px-6 ${
          scrolled ? 'h-14 sm:h-16' : 'h-16 sm:h-[72px]'
        }`}
      >
        {/* Left: Logo + Brand Name */}
        <a
          href="#topo"
          className="group flex min-w-0 shrink items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:gap-3"
          aria-label={`${STORE_BRAND.name} — voltar ao topo`}
        >
          <BrandLogo
            size="sm"
            className={`transition-all duration-200 group-hover:scale-105 ${
              scrolled ? 'h-8 w-8 sm:h-9 sm:w-9' : 'h-9 w-9 sm:h-11 sm:w-11'
            }`}
          />
          <div className="flex min-w-0 flex-col leading-none">
            <span
              className={`truncate font-serif font-semibold tracking-[0.14em] text-olive transition-all duration-200 ${
                scrolled ? 'text-base sm:text-xl' : 'text-lg sm:text-[22px]'
              }`}
            >
              {STORE_BRAND.name}
            </span>
            <span className="mt-0.5 truncate text-[10px] font-medium tracking-[0.16em] text-olive-muted uppercase">
              {STORE_BRAND.handle}
            </span>
          </div>
        </a>

        {/* Right: Catalog link (desktop) + Search icon + Animated Bag button */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleCatalogClick}
            className="hidden min-h-[44px] items-center rounded-full px-4 text-sm font-semibold text-olive transition-colors hover:bg-cream-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream cursor-pointer md:inline-flex"
          >
            Catálogo
          </button>

          <button
            type="button"
            onClick={onQuickSearch}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/45 bg-surface/90 text-olive transition-all hover:border-gold hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-[0.97] cursor-pointer"
            aria-label="Buscar produtos no catálogo"
            title="Buscar produtos"
          >
            <Search className="h-4.5 w-4.5" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={openBag}
            className="relative inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/45 bg-surface/95 px-3.5 py-2 text-sm font-medium text-olive shadow-[var(--shadow-card)] transition-all hover:border-gold hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-[0.98] cursor-pointer sm:px-4"
            aria-label={`Abrir sacola com ${totalItems} ${totalItems === 1 ? 'item' : 'itens'}`}
          >
            <motion.span
              key={lastAddedAt}
              initial={false}
              animate={
                lastAddedAt > 0 && !prefersReducedMotion
                  ? { scale: [1, 1.24, 0.96, 1], rotate: [0, -8, 6, 0] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="inline-flex items-center"
            >
              <ShoppingBag className="h-4.5 w-4.5 text-olive" strokeWidth={1.8} />
            </motion.span>
            <span className="hidden text-sm font-semibold sm:inline">
              Sacola
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={totalItems}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { scale: 0.65, opacity: 0 }
                }
                animate={{ scale: 1, opacity: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { scale: 0.65, opacity: 0 }
                }
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold ${
                  totalItems > 0
                    ? 'bg-olive text-cream-light'
                    : 'bg-cream-soft text-olive-muted'
                }`}
              >
                {totalItems}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
    </header>
  );
}
