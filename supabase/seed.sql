-- USE THAMAR — Initial Catalog Seed (14 products)
-- Uses /produtos/... paths so images work immediately before new Storage uploads.

insert into public.products (
  slug,
  name,
  category,
  description,
  images,
  active,
  sold_out,
  low_stock,
  featured_order,
  created_at
)
values
  (
    'batom-ruby-rose-obsidian',
    'Batom Ruby Rose Obsidian Cream Satin',
    'Maquiagem',
    'Batom da linha Obsidian com acabamento Cream Satin. Embalagem compacta e elegante para levar na bolsa e dar destaque aos lábios na sua maquiagem do dia a dia.',
    array['/produtos/batom-ruby-rose-obsidian-2.webp'],
    true,
    false,
    false,
    1,
    '2026-01-14T12:00:00Z'
  ),
  (
    'corretivo-liquido-ruby-rose',
    'Corretivo Líquido Ruby Rose Silk Skin',
    'Maquiagem',
    'Corretivo líquido Ruby Rose Silk Skin Soft Beauty (3,4 ml) em embalagem prática com aplicador. Ideal para compor a preparação de pele de forma leve e rápida.',
    array['/produtos/corretivo-liquido-ruby-rose.webp'],
    true,
    false,
    false,
    2,
    '2026-01-13T12:00:00Z'
  ),
  (
    'iluminador-compacto-dopamine',
    'Iluminador Compacto Ruby Rose Dopamine Coração',
    'Maquiagem',
    'Iluminador compacto Heart Radiance da linha Dopamine em estojo apaixonante em formato de coração. Perfeito para realçar os pontos altos do rosto com um toque luminoso.',
    array['/produtos/iluminador-compacto-dopamine-1.webp'],
    true,
    false,
    false,
    3,
    '2026-01-12T12:00:00Z'
  ),
  (
    'pincel-kabuki-rosa',
    'Pincel Kabuki Rosa com Estojo',
    'Maquiagem',
    'Pincel kabuki de cerdas rosas macias e densas com base anatômica e estojo protetor translúcido. Ótimo para aplicar e espalhar produtos faciais, mantendo as cerdas sempre protegidas na nécessaire.',
    array['/produtos/pincel-kabuki-rosa.webp'],
    true,
    false,
    false,
    4,
    '2026-01-11T12:00:00Z'
  ),
  (
    'kit-esponjas-maquiagem',
    'Kit 3 Esponjas de Maquiagem Mey Brasil',
    'Maquiagem',
    'Conjunto com 3 esponjas em estojo transparente: esponja de coelhinho rosa, puff redondo com fita de laço e mini puff estampado. Prático para aplicar e dar acabamento à maquiagem.',
    array['/produtos/kit-esponjas-maquiagem-2.webp'],
    true,
    false,
    false,
    5,
    '2026-01-10T12:00:00Z'
  ),
  (
    'bruma-glow-ouro-poran',
    'Bruma Glow Ouro Star Porán',
    'Skincare',
    'Bruma Glow Ouro Star da Porán (120 ml) com brilho dourado, Aloe Vera e Hamamélis. Desenvolvida para iluminar e fixar a maquiagem com frescor.',
    array['/produtos/bruma-glow-ouro-poran.webp'],
    true,
    false,
    false,
    6,
    '2026-01-09T12:00:00Z'
  ),
  (
    'sabonete-facial-uva',
    'Sabonete Facial Sweet Fruits Uva',
    'Skincare',
    'Sabonete facial Bella Bem Me Quero Sweet Fruits Uva em bisnaga de 100 ml. Pensado para uma limpeza delicada na rotina diária de cuidados com o rosto.',
    array['/produtos/sabonete-facial-uva-1.webp'],
    true,
    false,
    false,
    7,
    '2026-01-08T12:00:00Z'
  ),
  (
    'sabonete-pessego-poran',
    'Sabonete Pêssego Porán Corpo e Rosto',
    'Skincare',
    'Sabonete desodorante Porán Bem Me Quero Frutas Pêssego com Manteiga de Karité (145 g) para corpo e rosto. Deixa a pele com um toque macio e aveludado.',
    array['/produtos/sabonete-pessego-poran.webp'],
    true,
    false,
    false,
    8,
    '2026-01-07T12:00:00Z'
  ),
  (
    'esfoliante-morango',
    'Esfoliante Morango Isa Beauty 200ml',
    'Skincare',
    'Esfoliante de Morango Isa Beauty para corpo e rosto em pote de 200 ml. Textura cremosa com grânulos delicados para deixar a rotina de cuidados ainda mais agradável.',
    array['/produtos/esfoliante-morango-2.webp'],
    true,
    false,
    false,
    9,
    '2026-01-06T12:00:00Z'
  ),
  (
    'kit-esfoliante-e-escova-facial',
    'Kit Esfoliante Morango + Escova Facial',
    'Skincare',
    'Dupla prática de cuidados com Esfoliante Morango Isa Beauty (200 ml, corpo e rosto) e escova facial rosa em formato de sereia para acompanhar sua rotina de skincare.',
    array['/produtos/kit-esfoliante-e-escova-facial.webp'],
    true,
    false,
    false,
    10,
    '2026-01-05T12:00:00Z'
  ),
  (
    'body-splash-la-vie',
    'Body Splash La Vie Forever You',
    'Corpo & Banho',
    'Body Splash La Vie For Woman da Forever You em frasco spray de 100 ml com acabamento rosa e dourado. Ideal para perfumar o corpo após o banho ou ao longo do dia.',
    array['/produtos/body-splash-la-vie.webp'],
    true,
    false,
    false,
    11,
    '2026-01-04T12:00:00Z'
  ),
  (
    'faixa-de-cabelo-laco',
    'Faixa de Cabelo com Laço Peluciada',
    'Acessórios',
    'Faixa elástica em pelúcia macia com fundo creme, estampa delicada em marrom e rosa e detalhe de laço frontal. Perfeita para manter os fios afastados durante o skincare e a maquiagem.',
    array['/produtos/faixa-de-cabelo-laco-2.webp'],
    true,
    false,
    false,
    12,
    '2026-01-03T12:00:00Z'
  ),
  (
    'piranha-de-cabelo-pelucia',
    'Piranha de Cabelo Pelúcia Marrom',
    'Acessórios',
    'Presilha tipo piranha revestida em pelúcia macia em tom marrom aconchegante. Une praticidade e estilo para prender os cabelos no dia a dia.',
    array['/produtos/piranha-de-cabelo-pelucia-1.webp'],
    true,
    false,
    false,
    13,
    '2026-01-02T12:00:00Z'
  ),
  (
    'kit-piranhas-flor-e-xuxinha',
    'Kit 2 Piranhas Flor + Xuxinha Scrunchie',
    'Acessórios',
    'Cartela combinada com 2 piranhas em formato de flor em degradê verde e creme e 1 xuxinha scrunchie verde-menta. Um detalhe leve e charmoso para variar seus penteados.',
    array['/produtos/kit-piranhas-flor-e-xuxinha-1.webp'],
    true,
    false,
    false,
    14,
    '2026-01-01T12:00:00Z'
  )
on conflict (slug) do nothing;
