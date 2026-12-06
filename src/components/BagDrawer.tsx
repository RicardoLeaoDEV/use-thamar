import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
  type PanInfo,
} from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Copy,
  Info,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  DELIVERY_MODES,
  formatCurrency,
  PAYMENT_METHODS,
  PIX_INFO,
  PRICE,
  STORE_INFO,
  type DeliveryMode,
  type PaymentMethod,
} from '../config/store';
import { useBag } from '../context/BagContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { BrandImage } from './BrandImage';

interface FormErrors {
  customerName?: string;
  address?: string;
}

const DELIVERY_MODE_LABELS: Record<DeliveryMode, string> = {
  Entrega: 'Entrega via Uber Flex',
  Retirada: 'Retirada combinada',
};

export function BagDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isOpen,
    closeBag,
    updateQuantity,
    removeItem,
    clearBag,
  } = useBag();
  const prefersReducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const drawerRef = useRef<HTMLElement | null>(null);
  useFocusTrap(drawerRef, isOpen);

  const handleSheetDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 90 || info.velocity.y > 500) {
      closeBag();
    }
  };

  const [customerName, setCustomerName] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('Entrega');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Pix');
  const [clearAfterSend, setClearAfterSend] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [orderSent, setOrderSent] = useState(false);
  const [lastOrderPaymentMethod, setLastOrderPaymentMethod] =
    useState<PaymentMethod>('Pix');
  const [pixCopied, setPixCopied] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : false
  );

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 640);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setOrderSent(false);
      setPixCopied(false);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeBag();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeBag]);

  const itemsCountLabel =
    totalItems === 1 ? '1 item' : `${totalItems} itens`;
  const summaryLine = `${itemsCountLabel} = ${formatCurrency(subtotal)}`;

  const handleGoToCatalog = () => {
    closeBag();
    const target = document.getElementById('catalogo');
    target?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(PIX_INFO.key);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = PIX_INFO.key;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setPixCopied(true);
    window.setTimeout(() => setPixCopied(false), 3000);
  };

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!customerName.trim()) {
      nextErrors.customerName = 'Por favor, informe seu nome.';
    }
    if (deliveryMode === 'Entrega' && !address.trim()) {
      nextErrors.address =
        'Informe seu bairro e endereço para a entrega via Uber Flex.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleCheckout = (event: FormEvent) => {
    event.preventDefault();
    if (items.length === 0) return;
    if (!validate()) return;

    const url = buildWhatsAppUrl({
      customerName,
      deliveryMode,
      address,
      paymentMethod,
      items,
    });

    window.open(url, '_blank', 'noopener,noreferrer');
    setLastOrderPaymentMethod(paymentMethod);
    setOrderSent(true);

    if (clearAfterSend) {
      clearBag();
    }
  };

  const renderPixCopyCard = (compact = false) => (
    <div
      className={`rounded-2xl border border-gold/50 bg-gold-soft/85 text-left ${
        compact ? 'p-3.5' : 'mt-5 w-full p-4'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-wider text-olive uppercase">
          Chave Pix ({PIX_INFO.keyType})
        </span>
        <span className="text-xs text-olive-muted">{PIX_INFO.recipientName}</span>
      </div>
      <p className="mt-1.5 break-all rounded-lg bg-surface px-3 py-2 font-mono text-xs font-semibold text-olive">
        {PIX_INFO.key}
      </p>
      <button
        type="button"
        onClick={() => void handleCopyPix()}
        className={`mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer ${
          pixCopied
            ? 'border-olive bg-olive text-cream-light'
            : 'border-olive/25 bg-surface text-olive hover:border-olive hover:bg-cream-soft'
        }`}
      >
        {pixCopied ? (
          <>
            <Check className="h-4 w-4 text-gold" strokeWidth={2.2} />
            <span>Chave Pix copiada!</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" strokeWidth={1.8} />
            <span>Copiar chave Pix</span>
          </>
        )}
      </button>
    </div>
  );

  const drawerInitial = prefersReducedMotion
    ? { opacity: 0 }
    : isDesktop
      ? { x: '100%', opacity: 0.9 }
      : { y: '100%', opacity: 0.9 };

  const drawerExit = prefersReducedMotion
    ? { opacity: 0 }
    : isDesktop
      ? { x: '100%', opacity: 0.9 }
      : { y: '100%', opacity: 0.9 };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end sm:items-stretch"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bag-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
            onClick={closeBag}
            className="fixed inset-0 bg-olive/45 backdrop-blur-xs"
          />

          {/* Bottom-sheet on mobile (drag handle to close) / Right drawer on desktop */}
          <motion.aside
            ref={drawerRef}
            tabIndex={-1}
            initial={drawerInitial}
            animate={{ x: 0, y: 0, opacity: 1 }}
            exit={drawerExit}
            drag={!isDesktop && !prefersReducedMotion ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={handleSheetDragEnd}
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.25,
              ease: 'easeOut',
            }}
            className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-border bg-cream shadow-[var(--shadow-sheet)] sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:border-t-0 sm:border-l"
          >
            {/* Mobile drag handle (touch-none so dragging works smoothly without fighting scroll) */}
            <div
              onPointerDown={(event) => {
                if (!isDesktop) dragControls.start(event);
              }}
              className="flex cursor-grab touch-none justify-center pt-3 pb-1 active:cursor-grabbing sm:hidden"
              aria-hidden="true"
            >
              <span className="h-1.5 w-12 rounded-full bg-border" />
            </div>

            {/* Header with always-visible "X itens = R$ Y,00" */}
            <div className="flex items-center justify-between border-b border-border bg-cream px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-olive" strokeWidth={1.8} />
                <div>
                  <h2
                    id="bag-drawer-title"
                    className="font-serif text-2xl leading-none font-semibold text-olive"
                  >
                    Sua Sacola
                  </h2>
                  <p className="mt-1 text-sm font-medium text-olive-muted">
                    {summaryLine}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={clearBag}
                    className="min-h-[40px] rounded-full px-3 text-xs font-semibold text-olive-muted transition-colors hover:bg-cream-soft hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                  >
                    Limpar
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeBag}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-olive transition-colors hover:bg-cream-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                  aria-label="Fechar sacola"
                >
                  <X className="h-5 w-5" strokeWidth={1.8} />
                </button>
              </div>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {orderSent && items.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-5 py-8 text-center shadow-[var(--shadow-card)]">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-soft text-olive">
                    <CheckCircle2
                      className="h-7 w-7 text-gold"
                      strokeWidth={1.8}
                    />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-olive">
                    Pedido aberto no WhatsApp
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-olive-muted">
                    Envie a mensagem preenchida no WhatsApp para concluirmos seu
                    atendimento com carinho.
                  </p>

                  {lastOrderPaymentMethod === 'Pix' && renderPixCopyCard(false)}

                  <button
                    type="button"
                    onClick={handleGoToCatalog}
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-olive px-6 text-sm font-semibold text-cream-light transition-colors hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                  >
                    Ver catálogo
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-12 text-center shadow-[var(--shadow-card)]">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cream-soft text-olive-muted">
                    <ShoppingBag className="h-6 w-6" strokeWidth={1.6} />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-olive">
                    Sua sacola está esperando por você
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-olive-muted">
                    Que tal escolher seus produtinhos favoritos? Na nossa
                    boutique, tudo custa{' '}
                    <strong className="font-semibold text-olive">
                      {formatCurrency(PRICE)}
                    </strong>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={handleGoToCatalog}
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-olive px-6 text-sm font-semibold text-cream-light transition-colors hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
                  >
                    Ver catálogo
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Bag reservation notice */}
                  <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-cream-soft/85 px-3.5 py-2.5 text-sm leading-relaxed text-olive-muted">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                      strokeWidth={1.9}
                    />
                    <p>{STORE_INFO.bagReservationNotice}</p>
                  </div>

                  {/* Items list */}
                  <ul className="space-y-3" aria-label="Itens na sacola">
                    <AnimatePresence initial={false}>
                      {items.map(({ product, quantity }) => (
                        <motion.li
                          key={product.id}
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 16 }}
                          transition={{ duration: prefersReducedMotion ? 0.1 : 0.18, ease: 'easeOut' }}
                          className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 shadow-[var(--shadow-card)] transition-colors duration-200 hover:border-gold/55"
                        >
                          <BrandImage
                            src={product.images[0]}
                            alt={`${product.name} — ${product.category}`}
                            className="h-18 w-18 shrink-0 rounded-xl border border-border/60"
                            imgClassName="h-full w-full object-contain p-1.5"
                          />

                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 font-serif text-base leading-snug font-semibold text-olive">
                              {product.name}
                            </p>
                            <p className="mt-0.5 text-sm text-olive-muted">
                              {formatCurrency(product.price ?? PRICE)} un. &bull;{' '}
                              <strong className="font-semibold text-olive">
                                {formatCurrency(quantity * (product.price ?? PRICE))}
                              </strong>
                            </p>

                            <div className="mt-2 flex items-center justify-between gap-2">
                              <div className="inline-flex items-center rounded-lg border border-border bg-cream-soft p-0.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(product.id, quantity - 1)
                                  }
                                  className="flex h-9 w-9 items-center justify-center rounded-md text-olive transition-all duration-150 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer"
                                  aria-label={
                                    quantity === 1
                                      ? `Remover ${product.name} da sacola`
                                      : `Diminuir quantidade de ${product.name}`
                                  }
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                <span className="w-8 text-center text-sm font-bold text-olive">
                                  {quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(product.id, quantity + 1)
                                  }
                                  className="flex h-9 w-9 items-center justify-center rounded-md text-olive transition-all duration-150 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer"
                                  aria-label={`Aumentar quantidade de ${product.name}`}
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => removeItem(product.id)}
                                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-olive-muted transition-all duration-150 hover:bg-cream-soft hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-95 cursor-pointer"
                                aria-label={`Remover ${product.name} da sacola`}
                              >
                                <Trash2 className="h-4.5 w-4.5" strokeWidth={1.8} />
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>

                  {/* Subtotal summary card */}
                  <div className="space-y-2 rounded-2xl border border-gold/50 bg-gold-soft px-4 py-3.5">
                    <div className="flex items-center justify-between text-sm text-olive-muted">
                      <span>Resumo</span>
                      <span className="font-semibold text-olive">
                        {summaryLine}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-olive-muted">
                      <span>Recebimento</span>
                      <span className="font-medium text-olive">
                        {deliveryMode === 'Entrega'
                          ? 'Uber Flex'
                          : 'Retirada grátis'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-gold/30 pt-2">
                      <span className="text-xs font-semibold tracking-wide text-olive uppercase">
                        Subtotal dos produtos
                      </span>
                      <span className="text-xl font-bold text-olive">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>
                  </div>

                  {/* Checkout form */}
                  <form
                    id="whatsapp-checkout-form"
                    onSubmit={handleCheckout}
                    noValidate
                    className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-[var(--shadow-card)]"
                  >
                    <p className="font-serif text-xl font-semibold text-olive">
                      Finalizar pedido
                    </p>

                    {/* Customer name */}
                    <div>
                      <label
                        htmlFor="checkout-name"
                        className="mb-1.5 block text-sm font-semibold text-olive"
                      >
                        Seu nome *
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(event) => {
                          setCustomerName(event.target.value);
                          if (errors.customerName) {
                            setErrors((prev) => ({
                              ...prev,
                              customerName: undefined,
                            }));
                          }
                        }}
                        placeholder="Ex.: Maria Clara"
                        className={`min-h-[44px] w-full rounded-xl border bg-cream/60 px-3.5 text-base text-olive transition-colors placeholder:text-olive-muted/60 focus-visible:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 md:text-sm ${
                          errors.customerName
                            ? 'border-red-600 focus-visible:border-red-600'
                            : 'border-border focus-visible:border-gold'
                        }`}
                      />
                      {errors.customerName && (
                        <p className="mt-1 text-sm text-red-700">
                          {errors.customerName}
                        </p>
                      )}
                    </div>

                    {/* Delivery vs Pickup */}
                    <div>
                      <span className="mb-1.5 block text-sm font-semibold text-olive">
                        Forma de recebimento *
                      </span>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {DELIVERY_MODES.map((mode) => {
                          const active = deliveryMode === mode;
                          return (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => {
                                setDeliveryMode(mode);
                                if (mode === 'Retirada' && errors.address) {
                                  setErrors((prev) => ({
                                    ...prev,
                                    address: undefined,
                                  }));
                                }
                              }}
                              className={`min-h-[44px] rounded-xl border px-3 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.98] cursor-pointer ${
                                active
                                  ? 'border-olive bg-olive text-cream-light'
                                  : 'border-border bg-cream/50 text-olive-muted hover:border-gold hover:text-olive'
                              }`}
                            >
                              {DELIVERY_MODE_LABELS[mode]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Address field + Uber Flex info (shown only for Entrega) */}
                    {deliveryMode === 'Entrega' ? (
                      <div className="space-y-2.5">
                        <div>
                          <label
                            htmlFor="checkout-address"
                            className="mb-1.5 block text-sm font-semibold text-olive"
                          >
                            Bairro / Endereço *
                          </label>
                          <input
                            id="checkout-address"
                            type="text"
                            required
                            value={address}
                            onChange={(event) => {
                              setAddress(event.target.value);
                              if (errors.address) {
                                setErrors((prev) => ({
                                  ...prev,
                                  address: undefined,
                                }));
                              }
                            }}
                            placeholder="Rua, número, bairro e referência"
                            className={`min-h-[44px] w-full rounded-xl border bg-cream/60 px-3.5 text-base text-olive transition-colors placeholder:text-olive-muted/60 focus-visible:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 md:text-sm ${
                              errors.address
                                ? 'border-red-600 focus-visible:border-red-600'
                                : 'border-border focus-visible:border-gold'
                            }`}
                          />
                          {errors.address && (
                            <p className="mt-1 text-sm text-red-700">
                              {errors.address}
                            </p>
                          )}
                        </div>

                        <div className="flex items-start gap-2 rounded-xl border border-border bg-cream-soft/75 p-3 text-sm leading-relaxed text-olive-muted">
                          <Truck
                            className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                            strokeWidth={1.8}
                          />
                          <span>
                            <strong className="font-semibold text-olive">
                              Uber Flex:
                            </strong>{' '}
                            {STORE_INFO.deliveryFee}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-cream-soft/70 p-3 text-sm leading-relaxed text-olive-muted">
                        <MapPin
                          className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                          strokeWidth={1.8}
                        />
                        <span>
                          <strong className="font-semibold text-olive">
                            Retirada combinada:
                          </strong>{' '}
                          {STORE_INFO.pickupAddress}
                        </span>
                      </div>
                    )}

                    {/* Payment method */}
                    <div>
                      <span className="mb-1.5 block text-sm font-semibold text-olive">
                        Forma de pagamento *
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {PAYMENT_METHODS.map((method) => {
                          const active = paymentMethod === method;
                          return (
                            <button
                              key={method}
                              type="button"
                              onClick={() => setPaymentMethod(method)}
                              className={`min-h-[44px] rounded-xl border text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.98] cursor-pointer ${
                                active
                                  ? 'border-gold bg-gold-soft text-olive ring-1 ring-gold'
                                  : 'border-border bg-cream/50 text-olive-muted hover:border-gold hover:text-olive'
                              }`}
                            >
                              {method}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* One-click Pix key copy when Pix is selected */}
                    {paymentMethod === 'Pix' && renderPixCopyCard(true)}

                    {/* Optional clear bag preference */}
                    <label className="flex min-h-[44px] items-center gap-2.5 text-sm text-olive-muted cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={clearAfterSend}
                        onChange={(event) =>
                          setClearAfterSend(event.target.checked)
                        }
                        className="h-4.5 w-4.5 rounded border-border accent-olive"
                      />
                      <span>Limpar sacola após abrir o WhatsApp</span>
                    </label>
                  </form>
                </div>
              )}
            </div>

            {/* Sticky footer CTA with always-visible "X itens = R$ Y,00" */}
            {items.length > 0 && (
              <div className="border-t border-border bg-surface px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <div className="mb-2.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-olive-muted">
                    Total na sacola
                  </span>
                  <span className="font-bold text-olive">{summaryLine}</span>
                </div>
                <button
                  type="submit"
                  form="whatsapp-checkout-form"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-olive px-5 text-sm font-semibold text-cream-light shadow-[var(--shadow-card)] transition-all hover:bg-olive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.99] cursor-pointer"
                >
                  <MessageCircle className="h-4.5 w-4.5" strokeWidth={1.9} />
                  <span>Enviar pedido pelo WhatsApp</span>
                </button>
                {orderSent && (
                  <p className="mt-2 text-center text-xs font-medium text-olive-muted">
                    WhatsApp aberto em uma nova aba. Se preferir, copie a chave
                    Pix acima ou envie novamente.
                  </p>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
