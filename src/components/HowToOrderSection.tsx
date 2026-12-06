import { motion, useReducedMotion } from 'framer-motion';
import { MessageCircle, ShoppingBag, Sparkles } from 'lucide-react';
import { formatCurrency, PRICE } from '../config/store';

export function HowToOrderSection() {
  const prefersReducedMotion = useReducedMotion();

  const steps = [
    {
      number: '01',
      icon: Sparkles,
      title: 'Escolha os produtos',
      description: `Explore a vitrine de maquiagem, skincare, banho e acessórios — tudo por ${formatCurrency(PRICE)}.`,
    },
    {
      number: '02',
      icon: ShoppingBag,
      title: 'Monte sua sacola',
      description:
        'Adicione seus itens favoritos, ajuste as quantidades e escolha entrega via Uber Flex ou retirada.',
    },
    {
      number: '03',
      icon: MessageCircle,
      title: 'Finalize pelo WhatsApp',
      description:
        'Envie o resumo pronto em 1 clique e confirme o pagamento e o envio direto com a nossa equipe.',
    },
  ] as const;

  return (
    <section
      aria-labelledby="how-to-order-heading"
      className="border-t border-border/80 bg-surface/75"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.26 }}
          className="mb-8 text-center sm:mb-10"
        >
          <p className="text-xs font-semibold tracking-[0.2em] text-gold-dark uppercase">
            Simples e rápido
          </p>
          <h2
            id="how-to-order-heading"
            className="mt-1 font-serif text-3xl font-semibold text-olive sm:text-4xl"
          >
            Como pedir
          </h2>
        </motion.div>

        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.li
                key={step.number}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.25,
                  delay: prefersReducedMotion ? 0 : index * 0.06,
                }}
                className="relative flex flex-col items-center rounded-2xl border border-border bg-cream/65 p-6 text-center shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[var(--shadow-card-hover)]"
              >
                <span className="mb-3 text-xs font-semibold tracking-[0.2em] text-gold-dark">
                  PASSO {step.number}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/45 bg-surface text-olive shadow-xs">
                  <Icon className="h-5 w-5 text-gold" strokeWidth={1.9} />
                </div>
                <h3 className="mt-4 font-serif text-2xl font-semibold text-olive">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-olive-muted">
                  {step.description}
                </p>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
