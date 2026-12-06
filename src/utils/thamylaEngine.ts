import {
  formatCurrency,
  PRICE,
  STORE_BRAND,
  STORE_INFO,
} from '../config/store';
import type { BagItem } from '../context/BagContext';
import type { Product } from '../types/product';

export interface ThamylaReply {
  text: string;
  products?: Product[];
  action?: 'open-bag' | 'whatsapp';
  bundleLabel?: string;
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const SYNONYM_KEYWORDS: Record<string, string[]> = {
  maquiagem: [
    'maquiagem',
    'make',
    'batom',
    'boca',
    'labio',
    'labios',
    'gloss',
    'corretivo',
    'iluminador',
    'brilho',
    'pincel',
    'kabuki',
    'esponja',
    'esponjas',
    'puff',
    'ruby rose',
  ],
  skincare: [
    'skincare',
    'pele',
    'rosto',
    'facial',
    'sabonete',
    'esfoliante',
    'bruma',
    'limpeza',
    'hidratante',
    'hidratar',
    'escova',
    'poran',
    'morango',
    'uva',
    'pessego',
  ],
  corpo: [
    'corpo',
    'banho',
    'perfume',
    'body splash',
    'splash',
    'cheiroso',
    'fragrancia',
    'la vie',
  ],
  acessorios: [
    'acessorio',
    'acessorios',
    'cabelo',
    'faixa',
    'laco',
    'piranha',
    'presilha',
    'xuxinha',
    'scrunchie',
    'pelucia',
    'flor',
  ],
};

function findAvailableProducts(products: Product[]): Product[] {
  return products.filter((p) => p.active && !p.soldOut);
}

function pickDiverseBundle(products: Product[], count: number): Product[] {
  const available = findAvailableProducts(products);
  const chosen: Product[] = [];
  const usedCategories = new Set<string>();

  for (const product of available) {
    if (!usedCategories.has(product.category)) {
      chosen.push(product);
      usedCategories.add(product.category);
    }
    if (chosen.length === count) break;
  }

  for (const product of available) {
    if (chosen.length === count) break;
    if (!chosen.some((c) => c.id === product.id)) {
      chosen.push(product);
    }
  }

  return chosen;
}

export function generateThamylaReply(
  rawInput: string,
  products: Product[],
  bagItems: BagItem[]
): ThamylaReply {
  const query = normalize(rawInput);
  const available = findAvailableProducts(products);
  const totalBagItems = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const bagSubtotal = totalBagItems * PRICE;

  // 1. Bag / checkout help
  if (
    /\b(sacola|carrinho|pedido|finalizar|fechar|comprei|meu pedido)\b/.test(
      query
    )
  ) {
    if (totalBagItems === 0) {
      const suggestions = pickDiverseBundle(products, 3);
      return {
        text: `Sua sacola ainda está vazia! Como tudo na ${STORE_BRAND.name} custa ${formatCurrency(PRICE)}, que tal começar por um destes queridinhos disponíveis?`,
        products: suggestions,
      };
    }

    const summary = bagItems
      .map((item) => `• ${item.quantity}x ${item.product.name}`)
      .join('\n');

    return {
      text: `Você já tem ${totalBagItems} ${
        totalBagItems === 1 ? 'item' : 'itens'
      } na sacola, somando ${formatCurrency(bagSubtotal)}:\n${summary}\n\nQuando quiser concluir, basta abrir a sacola e enviar direto para o nosso WhatsApp!`,
      action: 'open-bag',
    };
  }

  // 2. Price / single price question
  if (/\b(preco|valor|quanto|custa|10|dez|barato)\b/.test(query)) {
    return {
      text: `Aqui na ${STORE_BRAND.name} é tudo no preço único de ${formatCurrency(PRICE)} por produto! Assim você pode combinar maquiagem, skincare, corpo & banho e acessórios sem susto no total. Quer que eu monte um kit de ${formatCurrency(PRICE * 2)} ou ${formatCurrency(PRICE * 3)}?`,
      products: pickDiverseBundle(products, 3),
    };
  }

  // 3. Delivery / Uber Flex / Pickup / Hours
  if (
    /\b(entrega|frete|uber|flex|taxa|retirada|retirar|endereco|horario|envio|entregam)\b/.test(
      query
    )
  ) {
    return {
      text: `Funciona assim:\n• Entrega: ${STORE_INFO.deliveryFee} ${STORE_INFO.deliveryTime}\n• Retirada: ${STORE_INFO.pickupAddress}\n• Atendimento: ${STORE_INFO.businessHours}\n\nSe quiser consultar o valor para o seu bairro agora, é só chamar no WhatsApp!`,
      action: 'whatsapp',
    };
  }

  // 4. Payment / Pix / Card
  if (/\b(pix|cartao|pagamento|pagar|dinheiro|credito|debito)\b/.test(query)) {
    return {
      text: `${STORE_INFO.paymentSummary} Ao escolher Pix na sacola, já aparece o botão de copiar a chave Pix em 1 clique para agilizar!`,
      action: totalBagItems > 0 ? 'open-bag' : undefined,
    };
  }

  // 5. Exchange / Warranty / Contact WhatsApp
  if (/\b(troca|avaria|defeito|garantia)\b/.test(query)) {
    return {
      text: STORE_INFO.exchangePolicy,
      action: 'whatsapp',
    };
  }

  if (/\b(whatsapp|zap|atendente|humana|falar|duvida)\b/.test(query)) {
    return {
      text: `Claro! Posso te encaminhar direto para o nosso WhatsApp oficial para falar com a equipe da ${STORE_BRAND.name}.`,
      action: 'whatsapp',
    };
  }

  // 6. Kits / Combos / Gift recommendations (R$ 20 or R$ 30)
  if (
    /\b(kit|kits|combo|presente|presentear|20|30|sugestao|sugestoes|dica|indica|combinacao|combinacoes)\b/.test(
      query
    )
  ) {
    const wants20 = /\b20\b/.test(query);
    const count = wants20 ? 2 : 3;
    const bundle = pickDiverseBundle(products, count);
    const bundleTotal = formatCurrency(bundle.length * PRICE);

    return {
      text: `Adorei a ideia! Selecionei esta combinação real da nossa vitrine para um kit de ${bundleTotal} (${bundle.length} itens de ${formatCurrency(PRICE)} cada). Você pode adicionar um por um ou o kit inteiro na sacola:`,
      products: bundle,
      bundleLabel: `Adicionar kit completo (${bundleTotal})`,
    };
  }

  // 7. Direct real catalog search (exact words first, then beauty synonyms)
  const searchTerms = query
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !['de', 'do', 'da', 'em', 'um', 'uma', 'para', 'pra', 'com', 'quero', 'tem', 'voce', 'voces', 'procuro', 'busco'].includes(word));

  if (searchTerms.length > 0) {
    const directMatches = available.filter((product) => {
      const haystack = normalize(
        `${product.name} ${product.category} ${product.description}`
      );
      return searchTerms.some((term) => haystack.includes(term));
    });

    if (directMatches.length > 0) {
      const topMatches = directMatches.slice(0, 4);
      return {
        text: `Encontrei ${topMatches.length} ${
          topMatches.length === 1
            ? 'opção disponível'
            : 'opções disponíveis'
        } na nossa vitrine por ${formatCurrency(PRICE)} cada:`,
        products: topMatches,
      };
    }

    // Synonym fallback mapped to real store categories
    for (const [group, keywords] of Object.entries(SYNONYM_KEYWORDS)) {
      if (searchTerms.some((term) => keywords.some((kw) => kw.includes(term) || term.includes(kw)))) {
        const categoryMap: Record<string, string> = {
          maquiagem: 'Maquiagem',
          skincare: 'Skincare',
          corpo: 'Corpo & Banho',
          acessorios: 'Acessórios',
        };
        const targetCategory = categoryMap[group];
        const categoryMatches = available
          .filter((p) => p.category === targetCategory)
          .slice(0, 4);

        if (categoryMatches.length > 0) {
          return {
            text: `Não achei exatamente com esse nome, mas separei ótimas opções de ${targetCategory} disponíveis agora por ${formatCurrency(PRICE)} cada:`,
            products: categoryMatches,
          };
        }
      }
    }
  }

  // 8. Friendly greeting / open fallback with real highlights
  if (/^(oi|ola|bom dia|boa tarde|boa noite|hey|eai|tudo bem)/.test(query)) {
    return {
      text: `Oi! Eu sou a Thamyla, consultora da ${STORE_BRAND.name}. Tudo por aqui custa ${formatCurrency(PRICE)}! Me diga o que você procura (ex.: batom, skincare, presente, kit de R$ 20) ou escolha um atalho abaixo.`,
      products: pickDiverseBundle(products, 2),
    };
  }

  return {
    text: `Não encontrei esse item exato no catálogo de hoje, mas olha estes destaques reais disponíveis por ${formatCurrency(PRICE)} cada — ou, se preferir, posso te levar direto ao nosso WhatsApp para consultar reposições!`,
    products: pickDiverseBundle(products, 3),
    action: 'whatsapp',
  };
}
