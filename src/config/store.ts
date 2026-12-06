export const PRICE = 10;

// TODO: atualizar dados reais da loja
export const WHATSAPP_NUMBER = '5581999999999';

// TODO: atualizar dados reais da loja
export const PIX_INFO = {
  key: 'contato@usethamar.com.br',
  keyType: 'E-mail',
  recipientName: 'USE THAMAR',
} as const;

export const STORE_BRAND = {
  name: 'USE THAMAR',
  handle: '@usethamar__',
  instagramUrl: 'https://instagram.com/usethamar__',
  tagline: 'Sua beleza, sua essência.',
  primaryLogo: '/logos/logo1.webp',
  heroEmblem: '/logos/use-thamar-emblema-hero.webp',
  // Optional: set a real photo path (e.g. '/logos/hero-bg.jpg') to use as Hero background
  heroBackgroundImage: '',
  monogramSvg: '/logos/use-thamar-logo-botanical-monogram-monogram-champanhe-oliva.svg',
  monogramPng: '/logos/use-thamar-logo-botanical-monogram-monogram-champanhe-oliva.png',
  horizontalLogo: '/logos/use-thamar-logo-botanical-monogram-horizontal-champanhe-oliva.png',
  verticalLogo: '/logos/use-thamar-logo-botanical-monogram-vertical-champanhe-oliva.png',
} as const;

export const CATEGORIES = [
  'Maquiagem',
  'Skincare',
  'Corpo & Banho',
  'Acessórios',
] as const;

export type ProductCategory = (typeof CATEGORIES)[number];

export const PAYMENT_METHODS = ['Pix', 'Cartão', 'Dinheiro'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const DELIVERY_MODES = ['Entrega', 'Retirada'] as const;
export type DeliveryMode = (typeof DELIVERY_MODES)[number];

// TODO: atualizar dados reais da loja
export const STORE_INFO = {
  deliveryArea: 'Entregamos na região metropolitana via Uber Flex (consulte seu bairro no WhatsApp).',
  deliveryFee: 'O valor da taxa de entrega é baseado no Uber Flex no momento do envio.',
  deliveryTime: 'Envios combinados pelo WhatsApp após a confirmação do pedido.',
  businessHours: 'Seg a Sáb, das 09h às 19h.',
  paymentSummary: 'Aceitamos Pix, Cartão (débito/crédito) e Dinheiro na entrega ou retirada.',
  pickupAddress: 'Rua Exemplo, 123 — Centro (retirada com horário combinado via WhatsApp).',
  orderFlow: 'Escolha seus itens na vitrine, monte sua sacola e finalize direto no WhatsApp.',
  restockNote: 'Novidades e reposições toda semana — tudo no nosso preço único especial.',
  bagReservationNotice:
    'Os itens na sacola não ficam reservados até a confirmação do pedido no WhatsApp.',
  exchangePolicy:
    'Por questões de higiene, cosméticos e acessórios abertos ou usados não possuem troca. Em caso de avaria no transporte ou defeito de embalagem, envie foto pelo WhatsApp em até 48h após o recebimento para realizarmos a troca ou estorno.',
} as const;

export interface StorePillar {
  id: string;
  title: string;
  description: string;
  icon: string;
}

// Mirrors the 4 official brand highlights in public/logos/
export const STORE_PILLARS: StorePillar[] = [
  {
    id: 'pagamento',
    title: 'Pagamento',
    description: STORE_INFO.paymentSummary,
    icon: '/logos/use-thamar-destaque-pagamento-champanhe-oliva.png',
  },
  {
    id: 'pedidos',
    title: 'Pedidos',
    description: `${STORE_INFO.orderFlow} Atendimento: ${STORE_INFO.businessHours}`,
    icon: '/logos/use-thamar-destaque-pedidos-champanhe-oliva.png',
  },
  {
    id: 'entregas',
    title: 'Entregas & Uber Flex',
    description: `${STORE_INFO.deliveryFee} ${STORE_INFO.deliveryTime}`,
    icon: '/logos/use-thamar-destaque-entregas-champanhe-oliva.png',
  },
  {
    id: 'novidades',
    title: 'Novidades',
    description: STORE_INFO.restockNote,
    icon: '/logos/use-thamar-destaque-novidades-champanhe-oliva.png',
  },
];

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}
