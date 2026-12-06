import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Heart,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORIES, type ProductCategory } from '../config/store';
import { useFavorites } from '../context/FavoritesContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import type { Product } from '../types/product';
import { ProductCard } from './ProductCard';
import { ProductModal } from './ProductModal';

export type CategoryFilter = 'Todas' | ProductCategory;
type SortOption = 'featured' | 'newest' | 'name-asc' | 'available-first';

const PRODUCT_HASH_PREFIX = '#produto-';

const QUICK_SEARCH_SUGGESTIONS = [
  'Batom',
  'Iluminador',
  'Bruma',
  'Sabonete',
  'Esfoliante',
  'Body Splash',
  'Piranha',
] as const;

const SORT_LABELS: Array<{ value: SortOption; label: string }> = [
  { value: 'featured', label: 'Destaques' },
  { value: 'newest', label: 'Mais recentes' },
  { value: 'name-asc', label: 'Nome (A–Z)' },
  { value: 'available-first', label: 'Disponíveis primeiro' },
];

interface ActiveFilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

interface CatalogSectionProps {
  products: Product[];
  loading?: boolean;
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  searchFocusToken: number;
  externalSelectedProduct: Product | null;
  onClearExternalProduct: () => void;
}

function getSlugFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (!hash.startsWith(PRODUCT_HASH_PREFIX)) return null;
  const rawSlug = hash.slice(PRODUCT_HASH_PREFIX.length);
  try {
    return decodeURIComponent(rawSlug) || null;
  } catch {
    return rawSlug || null;
  }
}

function setProductHash(slug: string | null) {
  if (typeof window === 'undefined') return;
  const base = `${window.location.pathname}${window.location.search}`;
  if (slug) {
    window.history.replaceState(null, '', `${base}${PRODUCT_HASH_PREFIX}${encodeURIComponent(slug)}`);
  } else if (window.location.hash.startsWith(PRODUCT_HASH_PREFIX)) {
    window.history.replaceState(null, '', base);
  }
}

export function CatalogSection({
  products,
  loading = false,
  selectedCategory,
  onSelectCategory,
  searchFocusToken,
  externalSelectedProduct,
  onClearExternalProduct,
}: CatalogSectionProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { favorites, favoritesCount } = useFavorites();
  const prefersReducedMotion = useReducedMotion();

  const [searchQuery, setSearchQuery] = useState('');
  const [hideSoldOut, setHideSoldOut] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const popoverWrapperRef = useRef<HTMLDivElement | null>(null);
  const mobileFiltersRef = useRef<HTMLDivElement | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : true
  );

  useEffect(() => {
    const handleResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useFocusTrap(mobileFiltersRef, filtersOpen && isMobileViewport);

  // Sync product opened from Thamyla assistant
  useEffect(() => {
    if (externalSelectedProduct) {
      setSelectedProduct(externalSelectedProduct);
      setProductHash(externalSelectedProduct.slug);
      onClearExternalProduct();
    }
  }, [externalSelectedProduct, onClearExternalProduct]);

  // Focus search input when triggered from Header quick-search icon
  useEffect(() => {
    if (searchFocusToken === 0) return;
    const section = document.getElementById('catalogo');
    section?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 320);
    return () => window.clearTimeout(timer);
  }, [searchFocusToken, prefersReducedMotion]);

  // Deep-link support via hash (#produto-slug) and legacy query (?produto=slug)
  const legacySlugParam = searchParams.get('produto');
  useEffect(() => {
    if (products.length === 0) return;

    const syncFromUrl = () => {
      const targetSlug = getSlugFromHash() ?? legacySlugParam;
      if (!targetSlug) return;
      const match = products.find((item) => item.slug === targetSlug);
      if (match) {
        setSelectedProduct(match);
        if (!getSlugFromHash() && legacySlugParam) {
          const next = new URLSearchParams(searchParams);
          next.delete('produto');
          setSearchParams(next, { replace: true });
          setProductHash(match.slug);
        }
      }
    };

    syncFromUrl();
    window.addEventListener('hashchange', syncFromUrl);
    return () => window.removeEventListener('hashchange', syncFromUrl);
  }, [products, legacySlugParam, searchParams, setSearchParams]);

  // Close desktop popover on outside click or Escape key
  useEffect(() => {
    if (!filtersOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFiltersOpen(false);
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        popoverWrapperRef.current &&
        !popoverWrapperRef.current.contains(event.target as Node)
      ) {
        if (window.innerWidth >= 768) {
          setFiltersOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [filtersOpen]);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setProductHash(product.slug);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
    setProductHash(null);
  };

  const tabs: CategoryFilter[] = ['Todas', ...CATEGORIES];

  const activeAdvancedFilterCount =
    (sortBy !== 'featured' ? 1 : 0) +
    (onlyFavorites ? 1 : 0) +
    (hideSoldOut ? 1 : 0);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    const filtered = products.filter((product) => {
      if (!product.active) return false;
      if (hideSoldOut && product.soldOut) return false;
      if (onlyFavorites && !favorites.includes(product.id)) return false;
      if (
        selectedCategory !== 'Todas' &&
        product.category !== selectedCategory
      ) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = `${product.name} ${product.category} ${product.description}`
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'newest') {
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name, 'pt-BR');
      }
      if (sortBy === 'available-first') {
        if (a.soldOut !== b.soldOut) return a.soldOut ? 1 : -1;
      }
      const orderDiff = (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0);
      if (orderDiff !== 0) return orderDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    products,
    searchQuery,
    selectedCategory,
    hideSoldOut,
    onlyFavorites,
    favorites,
    sortBy,
  ]);

  const suggestedFallbackProducts = useMemo(
    () => products.filter((p) => p.active && !p.soldOut).slice(0, 4),
    [products]
  );

  // Active filter chips with individual removal
  const activeFilterChips = useMemo<ActiveFilterChip[]>(() => {
    const chips: ActiveFilterChip[] = [];

    if (selectedCategory !== 'Todas') {
      chips.push({
        id: 'category',
        label: `Categoria: ${selectedCategory}`,
        onRemove: () => onSelectCategory('Todas'),
      });
    }

    if (searchQuery.trim() !== '') {
      chips.push({
        id: 'search',
        label: `Busca: "${searchQuery.trim()}"`,
        onRemove: () => setSearchQuery(''),
      });
    }

    if (onlyFavorites) {
      chips.push({
        id: 'favorites',
        label: 'Apenas favoritos',
        onRemove: () => setOnlyFavorites(false),
      });
    }

    if (hideSoldOut) {
      chips.push({
        id: 'hide-sold-out',
        label: 'Ocultar esgotados',
        onRemove: () => setHideSoldOut(false),
      });
    }

    if (sortBy !== 'featured') {
      const sortLabel =
        SORT_LABELS.find((opt) => opt.value === sortBy)?.label ?? sortBy;
      chips.push({
        id: 'sort',
        label: `Ordem: ${sortLabel}`,
        onRemove: () => setSortBy('featured'),
      });
    }

    return chips;
  }, [selectedCategory, onSelectCategory, searchQuery, onlyFavorites, hideSoldOut, sortBy]);

  const hasActiveFilters = activeFilterChips.length > 0;

  const clearAdvancedFilters = () => {
    setSortBy('featured');
    setOnlyFavorites(false);
    setHideSoldOut(false);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    onSelectCategory('Todas');
    clearAdvancedFilters();
  };

  const renderFilterControls = () => (
    <div className="space-y-4">
      <div>
        <label
          htmlFor="catalog-sort-select"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-olive uppercase"
        >
          Ordenar por
        </label>
        <select
          id="catalog-sort-select"
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value as SortOption)}
          className="min-h-[44px] w-full rounded-xl border border-gold/50 bg-cream px-3.5 text-base font-medium text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer md:text-sm"
        >
          {SORT_LABELS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        aria-pressed={onlyFavorites}
        onClick={() => setOnlyFavorites((prev) => !prev)}
        className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer ${
          onlyFavorites
            ? 'border-gold bg-gold-soft text-olive'
            : 'border-border bg-surface text-olive-muted hover:border-gold'
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <Heart
            className={`h-4 w-4 ${onlyFavorites ? 'text-gold' : ''}`}
            strokeWidth={1.9}
            fill={onlyFavorites ? 'currentColor' : 'none'}
          />
          <span>Apenas favoritos</span>
        </span>
        <span className="rounded-full bg-olive/10 px-2 py-0.5 text-xs font-semibold text-olive">
          {favoritesCount}
        </span>
      </button>

      <button
        type="button"
        role="switch"
        aria-checked={hideSoldOut}
        onClick={() => setHideSoldOut((prev) => !prev)}
        className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer ${
          hideSoldOut
            ? 'border-gold bg-gold-soft text-olive'
            : 'border-border bg-surface text-olive-muted hover:border-gold'
        }`}
      >
        <span>Ocultar esgotados</span>
        <span
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
            hideSoldOut ? 'bg-olive' : 'bg-border'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 rounded-full bg-surface shadow-xs transition-transform ${
              hideSoldOut ? 'translate-x-4.5' : 'translate-x-1'
            }`}
          />
        </span>
      </button>

      {activeAdvancedFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAdvancedFilters}
          className="min-h-[44px] w-full rounded-xl border border-transparent text-sm font-semibold text-olive-muted transition-colors hover:bg-cream-soft hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
        >
          Limpar filtros avançados
        </button>
      )}
    </div>
  );

  return (
    <section
      id="catalogo"
      className="mx-auto max-w-6xl scroll-mt-16 px-4 py-10 sm:scroll-mt-20 sm:px-6 sm:py-14"
    >
      {/* Section heading aligned with real-time product counter */}
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 sm:mb-7">
        <h2 className="font-serif text-3xl font-semibold text-olive sm:text-4xl">
          Nossa Vitrine
        </h2>
        <p aria-live="polite" className="text-sm font-medium text-olive-muted">
          {loading
            ? 'Carregando produtos...'
            : `${filteredProducts.length} ${
                filteredProducts.length === 1
                  ? 'produto encontrado'
                  : 'produtos encontrados'
              }`}
        </p>
      </div>

      {/* Streamlined Controls: Search + Filters button */}
      <div className="mb-3 space-y-3 sm:mb-4">
        <div className="flex items-center gap-2.5">
          {/* Search input (16px base on mobile prevents iOS auto-zoom) */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-olive-muted"
              strokeWidth={1.8}
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar produto por nome..."
              aria-label="Buscar produto por nome"
              className="min-h-[44px] w-full rounded-xl border border-border bg-surface pr-11 pl-10 text-base text-olive shadow-[var(--shadow-card)] transition-colors placeholder:text-olive-muted/70 focus-visible:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 md:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-1 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-olive-muted hover:bg-cream-soft hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                aria-label="Limpar busca"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Unified Filters Trigger (Popover on desktop / Bottom sheet on mobile) */}
          <div ref={popoverWrapperRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              aria-haspopup="dialog"
              aria-label="Abrir filtros e ordenação"
              className={`relative inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold shadow-[var(--shadow-card)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-[0.97] cursor-pointer sm:px-4 ${
                activeAdvancedFilterCount > 0 || filtersOpen
                  ? 'border-gold bg-gold-soft text-olive'
                  : 'border-border bg-surface text-olive hover:border-gold'
              }`}
            >
              <SlidersHorizontal
                className="h-4 w-4 text-gold"
                strokeWidth={1.9}
              />
              <span>Filtros</span>
              {activeAdvancedFilterCount > 0 && (
                <span
                  aria-label={`${activeAdvancedFilterCount} filtro(s) ativo(s)`}
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-olive px-1.5 text-xs font-bold text-cream-light"
                >
                  {activeAdvancedFilterCount}
                </span>
              )}
            </button>

            {/* Desktop Popover */}
            <AnimatePresence>
              {filtersOpen && (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 8, scale: 0.98 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 6, scale: 0.98 }
                  }
                  transition={{ duration: prefersReducedMotion ? 0.1 : 0.16 }}
                  role="dialog"
                  aria-label="Filtros do catálogo"
                  className="absolute right-0 z-40 mt-2 hidden w-72 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-sheet)] md:block"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-border/80 pb-2.5">
                    <span className="font-serif text-lg font-semibold text-olive">
                      Filtros e ordenação
                    </span>
                    <button
                      type="button"
                      onClick={() => setFiltersOpen(false)}
                      aria-label="Fechar filtros"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-olive-muted hover:bg-cream-soft hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {renderFilterControls()}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Removable active filter chips */}
        <AnimatePresence initial={false}>
          {activeFilterChips.length > 0 && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.18, ease: 'easeOut' }}
              aria-label="Filtros ativos"
              className="flex flex-wrap items-center gap-2 pt-1"
            >
              <AnimatePresence initial={false}>
                {activeFilterChips.map((chip) => (
                  <motion.button
                    key={chip.id}
                    type="button"
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                    transition={{ duration: prefersReducedMotion ? 0.1 : 0.16, ease: 'easeOut' }}
                    onClick={chip.onRemove}
                    aria-label={`Remover filtro ${chip.label}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-gold/60 bg-gold-soft px-3 py-1 text-xs font-semibold text-olive transition-all duration-150 hover:border-olive hover:bg-cream-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.97] cursor-pointer sm:text-sm"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3.5 w-3.5 text-olive-muted" strokeWidth={2} />
                  </motion.button>
                ))}
              </AnimatePresence>

              {activeFilterChips.length >= 2 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="min-h-[36px] rounded-full px-2.5 text-xs font-semibold text-olive-muted underline underline-offset-2 transition-colors hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer sm:text-sm"
                >
                  Limpar filtros
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sticky Category Bar tucked neatly right below the shrunk fixed Header */}
      <div className="sticky top-14 z-30 -mx-4 mb-6 border-b border-border/70 bg-cream/95 px-4 py-2.5 backdrop-blur-md sm:top-16 sm:-mx-6 sm:mb-8 sm:px-6">
        <div
          className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto"
          role="tablist"
          aria-label="Filtrar por categoria"
        >
          {tabs.map((tab) => {
            const isActive = selectedCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(tab)}
                className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream active:scale-[0.97] cursor-pointer ${
                  isActive
                    ? 'border-olive bg-olive text-cream-light shadow-[var(--shadow-card)]'
                    : 'border-border bg-surface text-olive-muted hover:border-gold hover:text-olive'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Bottom Sheet for Filters */}
      <AnimatePresence>
        {filtersOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Filtros do catálogo"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFiltersOpen(false)}
              className="fixed inset-0 bg-olive/40 backdrop-blur-xs"
            />

            <motion.div
              ref={mobileFiltersRef}
              tabIndex={-1}
              initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%' }}
              animate={{ y: 0, opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { y: '100%' }}
              drag={prefersReducedMotion ? false : 'y'}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.45 }}
              onDragEnd={(_event, info) => {
                if (info.offset.y > 80 || info.velocity.y > 450) {
                  setFiltersOpen(false);
                }
              }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.24,
                ease: 'easeOut',
              }}
              className="relative z-10 w-full rounded-t-3xl border-t border-border bg-cream px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-[var(--shadow-sheet)]"
            >
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-border"
              />

              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-serif text-2xl font-semibold text-olive">
                  Filtros e ordenação
                </h3>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  aria-label="Fechar filtros"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {renderFilterControls()}

              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-full bg-olive text-sm font-semibold text-cream-light transition-colors hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
              >
                Ver {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'produto' : 'produtos'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Product grid / Skeletons / Empty state */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)]"
            >
              <div className="aspect-square w-full animate-pulse rounded-xl bg-cream-soft" />
              <div className="mt-3 h-4 w-20 animate-pulse rounded-full bg-cream-soft" />
              <div className="mt-2.5 h-5 w-4/5 animate-pulse rounded bg-cream-soft" />
              <div className="mt-2 h-5 w-2/3 animate-pulse rounded bg-cream-soft" />
              <div className="mt-4 h-11 w-full animate-pulse rounded-xl bg-cream-soft" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="space-y-8">
          <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-surface px-6 py-12 text-center shadow-[var(--shadow-card)]">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft text-gold">
              <Sparkles className="h-5 w-5" strokeWidth={1.9} />
            </div>
            <p className="mt-3 font-serif text-2xl font-semibold text-olive sm:text-3xl">
              {onlyFavorites
                ? 'Sua lista de favoritos está vazia'
                : 'Não encontramos esse item'}
            </p>
            <p className="mt-1.5 max-w-md text-sm text-olive-muted">
              {onlyFavorites
                ? 'Toque no coração nos produtos que você amar para salvar tudo aqui e decidir com calma.'
                : 'Experimente uma das buscas populares abaixo ou limpe os filtros para ver toda a vitrine:'}
            </p>

            {!onlyFavorites && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {QUICK_SEARCH_SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      onSelectCategory('Todas');
                      setHideSoldOut(false);
                      setSearchQuery(term);
                    }}
                    className="min-h-[44px] rounded-full border border-border bg-cream px-4 text-sm font-semibold text-olive transition-all duration-150 hover:border-gold hover:bg-gold-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.97] cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-olive px-6 text-sm font-semibold text-cream-light transition-all duration-200 hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-surface active:scale-[0.98] cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
          </div>

          {suggestedFallbackProducts.length > 0 && (
            <div>
              <p className="mb-4 font-serif text-2xl font-semibold text-olive">
                Você também pode amar
              </p>
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {suggestedFallbackProducts.map((product, index) => (
                  <ProductCard
                    key={`suggest-${product.id}`}
                    product={product}
                    index={index}
                    onSelect={handleSelectProduct}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              onSelect={handleSelectProduct}
            />
          ))}
        </div>
      )}

      {/* Product details modal */}
      <ProductModal product={selectedProduct} onClose={handleCloseModal} />
    </section>
  );
}
