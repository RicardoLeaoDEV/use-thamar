import {
  formatCurrency,
  PRICE,
  STORE_BRAND,
  WHATSAPP_NUMBER,
  type DeliveryMode,
  type PaymentMethod,
} from '../config/store';
import type { BagItem } from '../context/BagContext';

export interface CheckoutOrderPayload {
  customerName: string;
  deliveryMode: DeliveryMode;
  address: string;
  paymentMethod: PaymentMethod;
  items: BagItem[];
}

export function buildWhatsAppMessage(payload: CheckoutOrderPayload): string {
  const { customerName, deliveryMode, address, paymentMethod, items } = payload;
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.quantity * (item.product.price ?? PRICE),
    0
  );
  const itemsLabel = totalItems === 1 ? '1 item' : `${totalItems} itens`;

  const itemLines = items.map((item, index) => {
    const itemUnitPrice = item.product.price ?? PRICE;
    const unitPriceLabel = formatCurrency(itemUnitPrice);
    const lineTotal = formatCurrency(item.quantity * itemUnitPrice);
    return `${index + 1}. ${item.product.name} — ${item.quantity}x ${unitPriceLabel} (${lineTotal})`;
  });

  const deliverySection =
    deliveryMode === 'Entrega'
      ? [
          '*Recebimento:* Entrega via Uber Flex',
          `*Bairro / Endereço:* ${address.trim()}`,
        ]
      : ['*Recebimento:* Retirada combinada'];

  const totalLine =
    deliveryMode === 'Entrega'
      ? `*Total:* ${itemsLabel} = ${formatCurrency(subtotal)} (+ taxa Uber Flex)`
      : `*Total:* ${itemsLabel} = ${formatCurrency(subtotal)}`;

  const lines = [
    `Olá, ${STORE_BRAND.name}! Gostaria de fazer meu pedido:`,
    '',
    `*Nome:* ${customerName.trim()}`,
    '',
    '*Itens do pedido:*',
    ...itemLines,
    '',
    totalLine,
    '',
    ...deliverySection,
    `*Pagamento:* ${paymentMethod}`,
  ];

  return lines.join('\n');
}

export function buildWhatsAppUrl(payload: CheckoutOrderPayload): string {
  const cleanPhone = WHATSAPP_NUMBER.replace(/\D/g, '');
  const message = buildWhatsAppMessage(payload);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppContactUrl(customMessage?: string): string {
  const cleanPhone = WHATSAPP_NUMBER.replace(/\D/g, '');
  const text =
    customMessage ??
    `Olá, ${STORE_BRAND.name}! Vim pelo site e gostaria de tirar uma dúvida.`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}
