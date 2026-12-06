import { motion } from 'framer-motion';
import {
  HeartHandshake,
  MessageCircle,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { formatCurrency, PRICE } from '../config/store';

export function BrandDifferentials() {
  const items = [
    {
      icon: Sparkles,
      title: `Tudo por ${formatCurrency(PRICE)}`,
      description:
        'Preço único e transparente em toda a vitrine para você montar sua seleção sem surpresas.',
    },
    {
      icon: HeartHandshake,
      title: 'Produtos selecionados com carinho',
      description:
        'Curadoria pensada para sua rotina de maquiagem, skincare, corpo & banho e acessórios.',
    },
    {
      icon: ShoppingBag,
      title: 'Compra simples e prática',
      description:
        'Adicione na sacola em poucos toques, salve favoritos e copie a chave Pix com um clique.',
    },
    {
      icon: MessageCircle,
      title: 'Atendimento pelo WhatsApp',
      description:
        'Pedido confirmado direto com a nossa equipe, com entrega via Uber Flex ou retirada combinada.',
    },
  ] as const;

  return (
    <section
      aria-labelledby="differentials-heading"
      className="border-t border-border/80 bg-surface/65"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="mb-8 text-center sm:mb-10"
        >
          <p className="text-[11px] font-semibold tracking-[0.22em] text-gold uppercase">
            Por que comprar na USE THAMAR
          </p>
          <h2
            id="differentials-heading"
            className="mt-1 font-serif text-3xl font-semibold text-olive sm:text-4xl"
          >
            Beleza acessível com acabamento boutique
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="flex flex-col items-center rounded-2xl border border-border bg-cream/75 p-6 text-center shadow-[var(--shadow-card)] transition-all duration-300 hover:border-gold/60 hover:bg-surface"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/35 bg-gold-soft text-olive shadow-xs">
                  <Icon className="h-5 w-5 text-gold" strokeWidth={1.8} />
                </div>
                <h3 className="mt-4 font-serif text-xl font-semibold text-olive">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-olive-muted sm:text-sm">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
