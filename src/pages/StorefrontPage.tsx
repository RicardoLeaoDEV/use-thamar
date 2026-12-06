import { useCallback, useState } from 'react';
import { BackToTopButton } from '../components/BackToTopButton';
import { BagDrawer } from '../components/BagDrawer';
import {
  CatalogSection,
  type CategoryFilter,
} from '../components/CatalogSection';
import { FaqSection } from '../components/FaqSection';
import { FloatingBagBar } from '../components/FloatingBagBar';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { HeroInfoBar } from '../components/HeroInfoBar';
import { HowToOrderSection } from '../components/HowToOrderSection';
import { ThamylaAssistant } from '../components/ThamylaAssistant';
import { useProducts } from '../hooks/useProducts';
import type { Product } from '../types/product';

export function StorefrontPage() {
  const { products, loading } = useProducts({ includeInactive: false });
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('Todas');
  const [searchFocusToken, setSearchFocusToken] = useState(0);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(
    null
  );

  const handleGoToCatalog = useCallback(() => {
    setSelectedCategory('Todas');
  }, []);

  const handleQuickSearch = useCallback(() => {
    setSearchFocusToken((prev) => prev + 1);
  }, []);

  const handleClearExternalProduct = useCallback(() => {
    setInspectedProduct(null);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-cream text-olive">
      <a
        href="#catalogo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-olive focus:px-4 focus:text-sm focus:font-semibold focus:text-cream-light focus:shadow-[var(--shadow-sheet)] focus:outline-none focus:ring-2 focus:ring-gold"
      >
        Pular para o catálogo
      </a>
      <Header
        onGoToCatalog={handleGoToCatalog}
        onQuickSearch={handleQuickSearch}
      />
      <main className="flex-1">
        <Hero />
        <HeroInfoBar />
        <CatalogSection
          products={products}
          loading={loading}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchFocusToken={searchFocusToken}
          externalSelectedProduct={inspectedProduct}
          onClearExternalProduct={handleClearExternalProduct}
        />
        <HowToOrderSection />
        <FaqSection />
      </main>
      <Footer onSelectCategory={setSelectedCategory} />
      <BackToTopButton />
      <FloatingBagBar />
      <ThamylaAssistant
        products={products}
        onInspectProduct={setInspectedProduct}
      />
      <BagDrawer />
    </div>
  );
}
