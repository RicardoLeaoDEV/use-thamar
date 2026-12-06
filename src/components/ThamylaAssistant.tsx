import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  MessageCircle,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { formatCurrency, PRICE, STORE_BRAND } from '../config/store';
import { useBag } from '../context/BagContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import type { Product } from '../types/product';
import { generateThamylaReply, type ThamylaReply } from '../utils/thamylaEngine';
import { buildWhatsAppContactUrl } from '../utils/whatsapp';
import { BrandImage } from './BrandImage';

const THAMYLA_AVATAR_URL = '/Personagem%203d%20-Thamyla/Thamyla.webp';

interface ChatMessage {
  id: string;
  sender: 'thamyla' | 'user';
  text: string;
  products?: Product[];
  action?: ThamylaReply['action'];
  bundleLabel?: string;
}

interface ThamylaAssistantProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
}

const QUICK_PROMPTS = [
  'Montar kit de R$ 30',
  'Dicas de Skincare',
  'Dicas de Maquiagem',
  'Minha sacola',
  'Entrega Uber Flex',
  'Falar no WhatsApp',
] as const;

export function ThamylaAssistant({
  products,
  onInspectProduct,
}: ThamylaAssistantProps) {
  const {
    items: bagItems,
    totalItems,
    subtotal,
    isOpen: isBagOpen,
    openBag,
    addItem,
    getItemQuantity,
  } = useBag();
  const prefersReducedMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [bubbleVisible, setBubbleVisible] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'thamyla',
      text: `Oi! Eu sou a Thamyla, sua consultora na ${STORE_BRAND.name} ✨ Aqui tudo custa ${formatCurrency(PRICE)}. Posso sugerir combinações, buscar produtos ou tirar dúvidas sobre entregas via Uber Flex!`,
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const chatPanelRef = useRef<HTMLElement | null>(null);
  useFocusTrap(chatPanelRef, isOpen);

  // Compact contextual speech bubble text
  const bubbleText = useMemo(() => {
    if (totalItems > 0) {
      return `${totalItems} ${
        totalItems === 1 ? 'item' : 'itens'
      } na sacola (${formatCurrency(subtotal)}). Quer ajuda para fechar?`;
    }
    return `Oi! Sou a Thamyla ✨ Posso te ajudar?`;
  }, [totalItems, subtotal]);

  // Always visible on both mobile and desktop (hidden only while bag drawer is open)
  const shouldRenderFloatingTrigger = !isBagOpen;

  // Auto-hide the speech bubble after 6 seconds once visible
  useEffect(() => {
    if (!shouldRenderFloatingTrigger || !bubbleVisible || isOpen) return;

    const timer = window.setTimeout(() => {
      setBubbleVisible(false);
    }, 6000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [shouldRenderFloatingTrigger, bubbleVisible, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const reply = generateThamylaReply(trimmed, products, bagItems);
    const botMsg: ChatMessage = {
      id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'thamyla',
      text: reply.text,
      products: reply.products,
      action: reply.action,
      bundleLabel: reply.bundleLabel,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInputValue('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendMessage(inputValue);
  };

  const handleAddBundle = (bundleProducts: Product[]) => {
    for (const product of bundleProducts) {
      addItem(product, 1);
    }
    setMessages((prev) => [
      ...prev,
      {
        id: `bundle-confirm-${Date.now()}`,
        sender: 'thamyla',
        text: `Prontinho! Adicionei os ${bundleProducts.length} itens do kit na sua sacola. Quando quiser finalizar pelo WhatsApp, é só abrir a sacola!`,
        action: 'open-bag',
      },
    ]);
  };

  if (!shouldRenderFloatingTrigger) return null;

  // Safe bottom margin so it never overlaps FloatingBagBar, buttons or products
  const bottomOffsetClass =
    totalItems > 0 ? 'bottom-24 sm:bottom-6' : 'bottom-5 md:bottom-6';

  return (
    <div
      className={`fixed right-4 z-50 flex flex-col items-end md:right-6 ${bottomOffsetClass}`}
    >
      {/* Interactive Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            ref={chatPanelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="false"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.96 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.1 : 0.22,
              ease: 'easeOut',
            }}
            aria-label="Chat com a assistente Thamyla"
            className="mb-3 flex max-h-[72vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-gold/50 bg-cream-light shadow-[var(--shadow-sheet)] sm:w-[380px]"
          >
            {/* Chat Header */}
            <div className="flex items-center justify-between gap-3 border-b border-border bg-olive px-4 py-3.5 text-cream-light">
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-gold bg-surface shadow-xs">
                  <img
                    src={THAMYLA_AVATAR_URL}
                    alt="Thamyla — Consultora USE THAMAR"
                    width={48}
                    height={48}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full scale-120 object-cover object-top"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h2 className="font-serif text-xl leading-none font-semibold text-cream-light">
                      Thamyla
                    </h2>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <p className="mt-0.5 text-xs text-cream-light/85">
                    Consultora {STORE_BRAND.name} &bull; Online
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full text-cream-light/85 transition-colors hover:bg-white/10 hover:text-cream-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer"
                aria-label="Fechar chat da Thamyla"
              >
                <X className="h-5 w-5" strokeWidth={1.9} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      isUser ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                        isUser
                          ? 'rounded-br-sm bg-olive text-cream-light'
                          : 'rounded-bl-sm border border-border bg-surface text-olive shadow-[var(--shadow-card)]'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {/* Real catalog product cards inside chat */}
                    {msg.products && msg.products.length > 0 && (
                      <div className="mt-2 w-full space-y-2">
                        {msg.products.map((product) => {
                          const qty = getItemQuantity(product.id);
                          return (
                            <div
                              key={`${msg.id}-${product.id}`}
                              className="flex items-center gap-2.5 rounded-2xl border border-border bg-surface p-2.5 shadow-[var(--shadow-card)]"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setIsOpen(false);
                                  onInspectProduct(product);
                                }}
                                className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-surface p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                                aria-label={`Ver ${product.name}`}
                              >
                                <BrandImage
                                  src={product.images[0]}
                                  alt={product.name}
                                  className="h-full w-full"
                                  imgClassName="h-full w-full object-contain"
                                />
                              </button>

                              <div className="min-w-0 flex-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsOpen(false);
                                    onInspectProduct(product);
                                  }}
                                  className="line-clamp-2 text-left font-serif text-sm leading-snug font-semibold text-olive transition-colors hover:text-gold-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                                >
                                  {product.name}
                                </button>
                                <p className="mt-0.5 text-xs font-bold text-olive">
                                  {formatCurrency(product.price ?? PRICE)}{' '}
                                  <span className="font-normal text-olive-muted">
                                    &bull; {product.category}
                                  </span>
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => addItem(product, 1)}
                                className={`inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.96] cursor-pointer ${
                                  qty > 0
                                    ? 'border border-gold bg-gold-soft text-olive'
                                    : 'bg-olive text-cream-light hover:bg-olive-hover'
                                }`}
                              >
                                {qty > 0 ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 text-gold" />
                                    <span>({qty})</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>Sacola</span>
                                  </>
                                )}
                              </button>
                            </div>
                          );
                        })}

                        {msg.bundleLabel && msg.products.length >= 2 && (
                          <button
                            type="button"
                            onClick={() => handleAddBundle(msg.products!)}
                            className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-gold/60 bg-gold-soft px-3 text-xs font-semibold text-olive transition-all duration-150 hover:bg-cream-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.98] cursor-pointer"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-gold" />
                            <span>{msg.bundleLabel}</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Action shortcuts inside chat */}
                    {msg.action === 'open-bag' && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsOpen(false);
                          openBag();
                        }}
                        className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-olive px-4 text-xs font-semibold text-cream-light shadow-xs transition-all duration-150 hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.98] cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5 text-gold" />
                        <span>Abrir minha sacola ({totalItems})</span>
                      </button>
                    )}

                    {msg.action === 'whatsapp' && (
                      <a
                        href={buildWhatsAppContactUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-olive/25 bg-surface px-4 text-xs font-semibold text-olive shadow-xs transition-all duration-150 hover:border-gold hover:bg-gold-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.98]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-gold" />
                        <span>Chamar no WhatsApp</span>
                      </a>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick action chips */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-border/80 bg-cream-soft/75 px-3 py-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="min-h-[38px] shrink-0 rounded-full border border-border bg-surface px-3 text-xs font-semibold text-olive transition-all duration-150 hover:border-gold hover:bg-gold-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.97] cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Free-text Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-border bg-surface p-2.5"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="Ex.: gloss, skincare, presente..."
                aria-label="Pergunte algo para a Thamyla"
                className="min-h-[44px] flex-1 rounded-xl border border-border bg-cream px-3.5 text-base text-olive placeholder:text-olive-muted/70 focus-visible:border-gold focus-visible:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 md:text-sm"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-olive text-cream-light transition-all duration-150 hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 disabled:opacity-45 cursor-pointer"
                aria-label="Enviar mensagem"
              >
                <Send className="h-4 w-4" strokeWidth={1.9} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Compact speech bubble above the avatar */}
      <AnimatePresence>
        {!isOpen && bubbleVisible && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.94 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.94 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.1 : 0.22,
              ease: 'easeOut',
            }}
            className="relative mb-2.5 max-w-[215px] rounded-2xl rounded-br-sm border border-gold/60 bg-surface/95 py-2 pr-7 pl-3 text-left text-xs leading-snug font-medium text-olive shadow-[var(--shadow-card-hover)] backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => {
                setBubbleVisible(false);
                setIsOpen(true);
              }}
              className="line-clamp-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
            >
              {bubbleText}
            </button>

            <button
              type="button"
              onClick={() => setBubbleVisible(false)}
              className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full text-olive-muted transition-colors hover:bg-cream-soft hover:text-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
              aria-label="Fechar aviso da Thamyla"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 right-9 h-3 w-3 rotate-45 border-r border-b border-gold/60 bg-surface sm:right-10"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prominent Floating Avatar Button (2x size: 96px mobile / 104px desktop, always visible) */}
      <motion.button
        type="button"
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.1 : 0.22 }}
        onClick={() => {
          setBubbleVisible(false);
          setIsOpen((prev) => !prev);
          window.setTimeout(() => inputRef.current?.focus(), 220);
        }}
        className="group relative flex h-24 w-24 items-center justify-center rounded-full border-2 border-gold bg-surface shadow-[var(--shadow-sheet)] ring-[3px] ring-cream-light transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive focus-visible:ring-offset-2 focus-visible:ring-offset-cream-light active:scale-95 cursor-pointer md:h-[104px] md:w-[104px]"
        aria-label={
          isOpen
            ? 'Fechar assistente virtual Thamyla'
            : 'Abrir assistente virtual Thamyla'
        }
        aria-expanded={isOpen}
      >
        <div className="h-full w-full overflow-hidden rounded-full bg-surface">
          <img
            src={THAMYLA_AVATAR_URL}
            alt="Assistente virtual Thamyla"
            width={104}
            height={104}
            loading="lazy"
            decoding="async"
            className="h-full w-full scale-120 object-cover object-top"
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute right-1 bottom-1 h-4 w-4 rounded-full border-2 border-surface bg-emerald-500 shadow-xs"
        />
      </motion.button>
    </div>
  );
}
