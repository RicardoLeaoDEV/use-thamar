import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Sparkles } from 'lucide-react';
import { formatCurrency, PRICE, STORE_BRAND } from '../config/store';

export function Hero() {
  const prefersReducedMotion = useReducedMotion();

  const handleExploreClick = () => {
    const catalog = document.getElementById('catalogo');
    catalog?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <section
      id="topo"
      aria-label={`Destaque principal ${STORE_BRAND.name}`}
      className="relative flex min-h-[88svh] items-center justify-center overflow-hidden bg-cream-light pt-16 pb-6 sm:pt-20 sm:pb-8"
    >
      {/* Responsive editorial flat-lay background: fundo1 (mobile) / fundo2 (desktop) */}
      <picture
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
      >
        <source
          media="(min-width: 768px)"
          srcSet="/fundo2.webp"
          type="image/webp"
        />
        <source
          media="(min-width: 768px)"
          srcSet="/fundo2.jpg"
          type="image/jpeg"
        />
        <source srcSet="/fundo1.webp" type="image/webp" />
        <img
          src="/fundo1.jpg"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
      </picture>

      {/* Cream translucent veil ensuring WCAG AA text contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cream-light/55"
      />

      {/* Centered Hero composition (plain wrapper with no stacking context so mix-blend-multiply blends directly into the photo from frame 0) */}
      <div className="relative mx-auto flex max-w-2xl flex-col items-center px-5 text-center">
        {/* 1. Circular botanical brand emblem with true multiply blend + soft radial edge feather */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: 'easeOut' }}
          className="mb-2 aspect-square h-80 w-80 max-h-[82vw] max-w-[82vw] rounded-full mix-blend-multiply sm:mb-2 sm:h-[min(360px,40svh)] sm:w-[min(360px,40svh)] sm:max-h-none sm:max-w-none lg:h-[min(420px,43svh)] lg:w-[min(420px,43svh)]"
          style={{
            WebkitMaskImage:
              'radial-gradient(closest-side, #000 82%, rgba(0, 0, 0, 0.45) 92%, transparent 100%)',
            maskImage:
              'radial-gradient(closest-side, #000 82%, rgba(0, 0, 0, 0.45) 92%, transparent 100%)',
          }}
        >
          <img
            src={STORE_BRAND.heroEmblem}
            alt={`Emblema ${STORE_BRAND.name}`}
            width={420}
            height={420}
            draggable={false}
            decoding="async"
            className="h-full w-full rounded-full object-contain select-none"
          />
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.28,
            delay: prefersReducedMotion ? 0 : 0.04,
            ease: 'easeOut',
          }}
          className="flex flex-col items-center"
        >
          {/* 2. Two-line Cormorant Garamond emerald headline */}
          <h1 className="font-serif text-5xl leading-[1.04] font-semibold tracking-tight text-olive md:text-[clamp(2.6rem,5.6svh,3.75rem)]">
            Sua beleza,
            <br />
            sua essência.
          </h1>

          {/* 3. Refined outlined CTA button */}
          <button
            type="button"
            onClick={handleExploreClick}
            className="group mt-5 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-olive/80 bg-cream-light/55 px-7 text-sm font-semibold text-olive backdrop-blur-xs transition-all duration-200 hover:border-olive hover:bg-olive hover:text-cream-light hover:shadow-[var(--shadow-card-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream-light active:scale-[0.98] cursor-pointer sm:mt-4"
          >
            <span>Explorar catálogo</span>
            <ArrowDown
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
              strokeWidth={1.9}
            />
          </button>

          {/* 4. Subtle single-price champagne seal below the CTA */}
          <div className="mt-3 inline-flex items-center gap-2 rounded-xl border border-gold/45 bg-surface/65 px-5 py-2 text-sm font-medium text-gold-dark backdrop-blur-xs sm:mt-2.5">
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-gold"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>Tudo por {formatCurrency(PRICE)}</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
