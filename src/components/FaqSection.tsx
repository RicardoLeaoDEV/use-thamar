import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { STORE_BRAND, STORE_INFO } from '../config/store';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'entrega',
    question: 'Qual o prazo e o valor da entrega?',
    answer: `${STORE_INFO.deliveryFee} ${STORE_INFO.deliveryTime} ${STORE_INFO.deliveryArea}`,
  },
  {
    id: 'pagamento',
    question: 'Quais são as formas de pagamento aceitas?',
    answer: `${STORE_INFO.paymentSummary} Ao finalizar no Pix, você pode copiar nossa chave com apenas 1 clique dentro da sacola.`,
  },
  {
    id: 'trocas',
    question: 'Como funcionam trocas e casos de avaria?',
    answer: STORE_INFO.exchangePolicy,
  },
  {
    id: 'retirada',
    question: 'Posso retirar meu pedido pessoalmente?',
    answer: `Sim! Basta selecionar "Retirada combinada" na sacola. Endereço: ${STORE_INFO.pickupAddress}`,
  },
  {
    id: 'acompanhamento',
    question: 'Como acompanho meu pedido após enviar?',
    answer: `Todo o acompanhamento acontece diretamente no nosso WhatsApp (${STORE_INFO.businessHours}): confirmamos a disponibilidade dos itens, enviamos o valor do Uber Flex e compartilhamos o trajeto assim que o pedido sair.`,
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="faq-heading"
      className="border-t border-border/80 bg-cream"
    >
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-gold-soft px-3.5 py-1 text-xs font-semibold tracking-wider text-olive uppercase">
            <ShieldCheck className="h-3.5 w-3.5 text-gold" strokeWidth={2} />
            <span>Compra segura &bull; {STORE_BRAND.handle}</span>
          </div>
          <h2
            id="faq-heading"
            className="mt-3 font-serif text-3xl font-semibold text-olive sm:text-4xl"
          >
            Dúvidas frequentes
          </h2>
          <p className="mt-1.5 text-sm text-olive-muted">
            Tudo claro sobre entregas, pagamentos, retirada e trocas.
          </p>
        </div>

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] transition-colors hover:border-gold/60"
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-semibold text-olive transition-colors hover:bg-cream-soft/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold cursor-pointer sm:text-base"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4.5 w-4.5 shrink-0 text-gold transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={2}
                    />
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0.1 : 0.22,
                        ease: 'easeOut',
                      }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border/70 px-5 py-4 text-sm leading-relaxed text-olive-muted">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
