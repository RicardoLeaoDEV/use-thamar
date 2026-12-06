import { motion } from 'framer-motion';
import { Clock, Instagram, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { STORE_BRAND, STORE_INFO, STORE_PILLARS } from '../config/store';
import { buildWhatsAppContactUrl } from '../utils/whatsapp';

export function StoreInfoStrip() {
  return (
    <section
      aria-labelledby="store-info-heading"
      className="border-t border-border/80 bg-cream-soft/65"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="mb-8 text-center"
        >
          <p className="text-[11px] font-semibold tracking-[0.22em] text-gold uppercase">
            Como funciona a loja
          </p>
          <h2
            id="store-info-heading"
            className="mt-1 font-serif text-3xl font-semibold text-olive sm:text-4xl"
          >
            Cuidado em cada detalhe
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STORE_PILLARS.map((pillar, index) => (
            <motion.div
              key={pillar.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="flex flex-col items-center rounded-2xl border border-border bg-surface p-6 text-center shadow-[var(--shadow-card)]"
            >
              <img
                src={pillar.icon}
                alt={pillar.title}
                loading="lazy"
                className="h-16 w-16 rounded-full border border-border/80 object-cover shadow-[0_6px_16px_rgba(45,58,48,0.12)]"
              />
              <h3 className="mt-4 font-serif text-xl font-semibold text-olive">
                {pillar.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-olive-muted sm:text-sm">
                {pillar.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Authentic Brand Trust & Instagram Community Banner (no fake reviews) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mt-6 overflow-hidden rounded-3xl border border-gold/40 bg-gradient-to-br from-surface via-surface to-gold-soft/55 p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-gold-soft px-3 py-1 text-[11px] font-semibold tracking-wider text-olive uppercase">
                <ShieldCheck className="h-3.5 w-3.5 text-gold" strokeWidth={2} />
                <span>Loja oficial &bull; {STORE_BRAND.handle}</span>
              </div>

              <h3 className="mt-3 font-serif text-2xl font-semibold text-olive sm:text-3xl">
                Acompanhe novidades, reposições e pedidos reais no Instagram
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-olive-muted sm:text-sm">
                Mostramos os produtos de pertinho nos Stories toda semana, com
                atendimento humano pelo WhatsApp, transparência no envio via Uber
                Flex e conferência cuidadosa de cada pedido.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
              <a
                href={STORE_BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-olive px-6 text-xs font-semibold text-cream-light shadow-[var(--shadow-card)] transition-colors hover:bg-olive-hover sm:text-sm"
              >
                <Instagram className="h-4 w-4 text-gold" strokeWidth={1.9} />
                <span>Seguir {STORE_BRAND.handle}</span>
              </a>

              <a
                href={buildWhatsAppContactUrl(
                  `Olá, ${STORE_BRAND.name}! Vim pelo site e quero acompanhar as novidades.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-olive/25 bg-surface px-6 text-xs font-semibold text-olive transition-colors hover:border-olive hover:bg-cream-soft sm:text-sm"
              >
                <MessageCircle className="h-4 w-4 text-gold" strokeWidth={1.9} />
                <span>Falar no WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Concise practical info */}
          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border/80 pt-5 text-xs text-olive-muted sm:grid-cols-2 sm:text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                strokeWidth={1.8}
              />
              <p>
                <strong className="font-semibold text-olive">
                  Retirada e entregas:
                </strong>{' '}
                {STORE_INFO.pickupAddress} {STORE_INFO.deliveryArea}
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                strokeWidth={1.8}
              />
              <p>
                <strong className="font-semibold text-olive">
                  Horário de atendimento:
                </strong>{' '}
                {STORE_INFO.businessHours}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
