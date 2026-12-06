import { Clock, Instagram, MessageCircle } from 'lucide-react';
import {
  CATEGORIES,
  formatCurrency,
  PRICE,
  STORE_BRAND,
  STORE_INFO,
  type ProductCategory,
} from '../config/store';
import { buildWhatsAppContactUrl } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onSelectCategory?: (category: 'Todas' | ProductCategory) => void;
}

export function Footer({ onSelectCategory }: FooterProps) {
  const handleCategoryClick = (category: 'Todas' | ProductCategory) => {
    onSelectCategory?.(category);
    const catalog = document.getElementById('catalogo');
    catalog?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-border bg-cream-soft/85 pb-24 sm:pb-0">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Column 1: Logo, tagline, Instagram & WhatsApp */}
          <div className="flex flex-col items-center text-center md:col-span-5 md:items-start md:text-left">
            <div className="flex items-center gap-3">
              <BrandLogo size="md" />
              <div>
                <p className="font-serif text-2xl leading-none font-semibold tracking-[0.12em] text-olive">
                  {STORE_BRAND.name}
                </p>
                <p className="mt-1 font-serif text-base italic text-olive-muted">
                  {STORE_BRAND.tagline}
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-olive-muted">
              Boutique de beleza com preço único de{' '}
              <strong className="font-semibold text-olive">
                {formatCurrency(PRICE)}
              </strong>
              . Pedido simples, rápido e atendimento próximo pelo WhatsApp.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
              <a
                href={STORE_BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-olive shadow-[var(--shadow-card)] transition-all duration-200 hover:border-gold hover:text-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft active:scale-[0.98]"
              >
                <Instagram className="h-4 w-4 text-gold" strokeWidth={1.9} />
                <span>{STORE_BRAND.handle}</span>
              </a>

              <a
                href={buildWhatsAppContactUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-olive px-5 text-sm font-semibold text-cream-light shadow-[var(--shadow-card)] transition-all duration-200 hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4 text-gold" strokeWidth={1.9} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Category Shortcuts */}
          <div className="flex flex-col items-center text-center md:col-span-3 md:items-start md:text-left">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-gold-dark uppercase">
              Vitrine
            </h3>
            <ul className="mt-3 space-y-1.5 text-sm text-olive-muted">
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('Todas')}
                  className="inline-flex min-h-[44px] items-center rounded-lg px-2 transition-colors hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                >
                  Todos os produtos
                </button>
              </li>
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(category)}
                    className="inline-flex min-h-[44px] items-center rounded-lg px-2 transition-colors hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Business Hours & Delivery Note */}
          <div className="flex flex-col items-center text-center md:col-span-4 md:items-start md:text-left">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-gold-dark uppercase">
              Atendimento
            </h3>
            <div className="mt-3 w-full rounded-2xl border border-border bg-surface p-4 text-left shadow-[var(--shadow-card)]">
              <div className="flex items-start gap-2.5 text-sm text-olive">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                  strokeWidth={1.9}
                />
                <div>
                  <p className="font-semibold">Horário de atendimento</p>
                  <p className="mt-0.5 text-olive-muted">
                    {STORE_INFO.businessHours}
                  </p>
                </div>
              </div>
              <p className="mt-3 border-t border-border/70 pt-3 text-sm leading-relaxed text-olive-muted">
                {STORE_INFO.deliveryFee}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-border/80 pt-6 text-center text-sm text-olive-muted">
          &copy; {new Date().getFullYear()} {STORE_BRAND.name} &bull; Tudo por{' '}
          {formatCurrency(PRICE)}. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}
