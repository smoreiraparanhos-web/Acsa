/**
 * ACSA — Catálogo
 * ---------------------------------------------------------------
 * Para cadastrar um produto, copie um objeto da lista `products` e ajuste os campos.
 * Todos os itens abaixo são DEMONSTRATIVOS (demo: true): nomes, descrições,
 * tamanhos e fotos servem apenas para apresentar o layout.
 *
 * Campos:
 *  slug          identificador único usado na URL (#/produto/slug). Sem acentos ou espaços.
 *  name          nome exibido.
 *  category      "vestidos" | "bijuterias" | "acessorios" (ver `categories`).
 *  type          subtipo da categoria (ver `categories[].types`).
 *  price         número em reais (ex.: 289.9) ou null para "Valor sob consulta".
 *  availability  "disponivel" | "sob-encomenda" | "esgotado" | null (a confirmar).
 *  featured      true para aparecer na vitrine "Coleção em destaque".
 *  demo          true para exibir a etiqueta "exemplo" (somente quando config.demoMode = true).
 *  images        lista de { src, alt }. A primeira é a foto principal; a segunda aparece no hover.
 *  description   texto curto da peça.
 *  details       lista de características (opcional).
 *  variants      { name: 'Tamanho', options: ['P', 'M', 'G'] } ou null.
 */
window.ACSA = window.ACSA || {};

(function (ACSA) {
  'use strict';

  const IMG = 'assets/images/produtos/';

  const categories = [
    {
      id: 'vestidos',
      name: 'Vestidos',
      singular: 'Vestido',
      intro: 'Confeccionados à mão, um a um, do risco ao último ponto.',
      cover: 'assets/images/editorial/categoria-vestidos.webp',
      coverAlt: 'Mulher com vestido branco leve em dia ensolarado',
      types: [
        { id: 'longo', name: 'Longos' },
        { id: 'midi', name: 'Midi' },
        { id: 'curto', name: 'Curtos' },
      ],
    },
    {
      id: 'bijuterias',
      name: 'Bijuterias',
      singular: 'Bijuteria',
      intro: 'Pequenos brilhos para acompanhar o vestido — sem roubar a cena.',
      cover: 'assets/images/editorial/categoria-bijuterias.webp',
      coverAlt: 'Colar delicado com pingente sobre camisa branca',
      types: [
        { id: 'brincos', name: 'Brincos' },
        { id: 'colares', name: 'Colares' },
        { id: 'pulseiras', name: 'Pulseiras' },
        { id: 'aneis', name: 'Anéis' },
        { id: 'conjuntos', name: 'Conjuntos' },
      ],
    },
    {
      id: 'acessorios',
      name: 'Acessórios',
      singular: 'Acessório',
      intro: 'Bolsas e complementos escolhidos com o mesmo olhar.',
      cover: 'assets/images/editorial/categoria-acessorios.webp',
      coverAlt: 'Mulher em vestido claro segurando uma bolsa de palha',
      types: [{ id: 'bolsas', name: 'Bolsas' }],
    },
  ];

  const DEMO_SIZES = { name: 'Tamanho', options: ['P', 'M', 'G'] };

  const products = [
    {
      slug: 'vestido-aurora',
      name: 'Vestido Aurora',
      category: 'vestidos',
      type: 'longo',
      price: null,
      availability: null,
      featured: true,
      demo: true,
      images: [
        { src: IMG + 'vestido-aurora-1.webp', alt: 'Vestido Aurora, longo azul-claro com transpasse, à beira-mar' },
        { src: IMG + 'vestido-aurora-2.webp', alt: 'Detalhe do decote e das alças finas do Vestido Aurora' },
      ],
      description:
        'Longo de alças finas, com transpasse frontal e saia fluida que acompanha o movimento.',
      details: ['Comprimento longo', 'Alças finas', 'Transpasse frontal'],
      variants: DEMO_SIZES,
    },
    {
      slug: 'vestido-lirio',
      name: 'Vestido Lírio',
      category: 'vestidos',
      type: 'curto',
      price: null,
      availability: null,
      featured: true,
      demo: true,
      images: [
        { src: IMG + 'vestido-lirio-1.webp', alt: 'Vestido Lírio, curto e branco com ombros à mostra' },
        { src: IMG + 'vestido-lirio-2.webp', alt: 'Detalhe do babado ombro a ombro do Vestido Lírio' },
      ],
      description: 'Curto, branco, com babado ombro a ombro e saia leve em camadas.',
      details: ['Comprimento curto', 'Decote ombro a ombro', 'Saia em camadas'],
      variants: DEMO_SIZES,
    },
    {
      slug: 'vestido-camelia',
      name: 'Vestido Camélia',
      category: 'vestidos',
      type: 'longo',
      price: null,
      availability: null,
      featured: true,
      demo: true,
      images: [
        { src: IMG + 'vestido-camelia-1.webp', alt: 'Vestido Camélia, longo rosé com mangas amplas' },
        { src: IMG + 'vestido-camelia-2.webp', alt: 'Detalhe das mangas e da faixa na cintura do Vestido Camélia' },
      ],
      description: 'Longo rosé com mangas amplas, faixa na cintura e barra assimétrica.',
      details: ['Comprimento longo', 'Mangas amplas', 'Faixa para amarrar'],
      variants: DEMO_SIZES,
    },
    {
      slug: 'vestido-dalia',
      name: 'Vestido Dália',
      category: 'vestidos',
      type: 'midi',
      price: null,
      availability: null,
      featured: true,
      demo: true,
      images: [
        { src: IMG + 'vestido-dalia-1.webp', alt: 'Vestido Dália, midi vinho com botões frontais' },
        { src: IMG + 'vestido-dalia-2.webp', alt: 'Detalhe da gola e da carcela de botões do Vestido Dália' },
      ],
      description: 'Midi vinho com gola, carcela de botões e saia franzida a partir da cintura.',
      details: ['Comprimento midi', 'Botões frontais', 'Mangas longas'],
      variants: DEMO_SIZES,
    },
    {
      slug: 'vestido-iris',
      name: 'Vestido Íris',
      category: 'vestidos',
      type: 'curto',
      price: null,
      availability: null,
      featured: false,
      demo: true,
      images: [
        { src: IMG + 'vestido-iris-1.webp', alt: 'Vestido Íris, chemise curto em tom azul jeans' },
        { src: IMG + 'vestido-iris-2.webp', alt: 'Detalhe dos bolsos e botões do Vestido Íris' },
      ],
      description: 'Chemise curto em tom azul, com bolsos frontais e mangas curtas.',
      details: ['Comprimento curto', 'Modelagem chemise', 'Bolsos frontais'],
      variants: DEMO_SIZES,
    },
    {
      slug: 'vestido-violeta',
      name: 'Vestido Violeta',
      category: 'vestidos',
      type: 'midi',
      price: null,
      availability: null,
      featured: false,
      demo: true,
      images: [
        { src: IMG + 'vestido-violeta-1.webp', alt: 'Vestido Violeta, estampa floral delicada sobre fundo claro' },
        { src: IMG + 'vestido-violeta-2.webp', alt: 'Detalhe da estampa floral do Vestido Violeta' },
      ],
      description: 'Midi transpassado com estampa floral delicada sobre fundo claro.',
      details: ['Comprimento midi', 'Modelagem transpassada', 'Estampa floral'],
      variants: DEMO_SIZES,
    },
    {
      slug: 'colar-perolas',
      name: 'Colar Pérolas',
      category: 'bijuterias',
      type: 'colares',
      price: null,
      availability: null,
      featured: true,
      demo: true,
      images: [
        { src: IMG + 'colar-perolas-1.webp', alt: 'Colar de pérolas com fecho trabalhado em estojo' },
        { src: IMG + 'colar-perolas-2.webp', alt: 'Detalhe do fecho do Colar Pérolas' },
      ],
      description: 'Fio de pérolas com fecho trabalhado, para usar rente ao colo.',
      details: ['Fio único', 'Fecho trabalhado'],
      variants: null,
    },
    {
      slug: 'brincos-torcidos',
      name: 'Brincos Torcidos',
      category: 'bijuterias',
      type: 'brincos',
      price: null,
      availability: null,
      featured: true,
      demo: true,
      images: [
        { src: IMG + 'brinco-concha-1.webp', alt: 'Par de brincos dourados em formato torcido' },
        { src: IMG + 'brinco-concha-2.webp', alt: 'Detalhe da textura dos Brincos Torcidos' },
      ],
      description: 'Argola curta em desenho torcido, com acabamento dourado.',
      details: ['Argola curta', 'Desenho torcido'],
      variants: null,
    },
    {
      slug: 'pulseira-entrelacada',
      name: 'Pulseira Entrelaçada',
      category: 'bijuterias',
      type: 'pulseiras',
      price: null,
      availability: null,
      featured: true,
      demo: true,
      images: [
        { src: IMG + 'pulseira-entrelacada-1.webp', alt: 'Pulseira rígida de desenho entrelaçado com brilhos' },
        { src: IMG + 'pulseira-entrelacada-2.webp', alt: 'Detalhe dos brilhos da Pulseira Entrelaçada' },
      ],
      description: 'Pulseira rígida em desenho entrelaçado, cravejada de pequenos brilhos.',
      details: ['Modelo rígido', 'Desenho entrelaçado'],
      variants: null,
    },
    {
      slug: 'trio-aneis',
      name: 'Trio de Anéis',
      category: 'bijuterias',
      type: 'aneis',
      price: null,
      availability: null,
      featured: false,
      demo: true,
      images: [
        { src: IMG + 'aneis-pedras-1.webp', alt: 'Três anéis dourados com pedras coloridas' },
        { src: IMG + 'aneis-pedras-2.webp', alt: 'Detalhe das pedras do Trio de Anéis' },
      ],
      description: 'Três anéis dourados com pedras em tons suaves, para usar juntos ou separados.',
      details: ['Três peças', 'Pedras coloridas'],
      variants: { name: 'Aro', options: ['14', '16', '18'] },
    },
    {
      slug: 'conjunto-colares',
      name: 'Conjunto de Colares',
      category: 'bijuterias',
      type: 'conjuntos',
      price: null,
      availability: null,
      featured: false,
      demo: true,
      images: [
        { src: IMG + 'conjunto-colares-1.webp', alt: 'Conjunto de três colares dourados sobrepostos com medalha' },
        { src: IMG + 'conjunto-colares-2.webp', alt: 'Detalhe da medalha do Conjunto de Colares' },
      ],
      description: 'Três correntes douradas em comprimentos diferentes, com medalha central.',
      details: ['Três correntes', 'Medalha central'],
      variants: null,
    },
    {
      slug: 'bolsa-rose',
      name: 'Bolsa Rosé',
      category: 'acessorios',
      type: 'bolsas',
      price: null,
      availability: null,
      featured: true,
      demo: true,
      images: [
        { src: IMG + 'bolsa-rose-1.webp', alt: 'Bolsa rosé estruturada com corrente prateada' },
        { src: IMG + 'bolsa-rose-2.webp', alt: 'Detalhe da aba em V da Bolsa Rosé' },
      ],
      description: 'Bolsa estruturada em tom rosé, com aba em V e alça de corrente.',
      details: ['Modelo estruturado', 'Alça de corrente'],
      variants: null,
    },
    {
      slug: 'bolsa-trancada',
      name: 'Bolsa Trançada',
      category: 'acessorios',
      type: 'bolsas',
      price: null,
      availability: null,
      featured: false,
      demo: true,
      images: [
        { src: IMG + 'bolsa-trancada-1.webp', alt: 'Bolsa caramelo de trama larga com corrente dourada' },
        { src: IMG + 'bolsa-trancada-2.webp', alt: 'Detalhe da trama da Bolsa Trançada' },
      ],
      description: 'Bolsa caramelo de trama larga, com corrente dourada aplicada.',
      details: ['Trama larga', 'Corrente aplicada'],
      variants: null,
    },
    {
      slug: 'bolsa-cesto',
      name: 'Bolsa Cesto',
      category: 'acessorios',
      type: 'bolsas',
      price: null,
      availability: null,
      featured: false,
      demo: true,
      images: [
        { src: IMG + 'bolsa-palha-1.webp', alt: 'Bolsa cesto com base trançada e alça superior' },
        { src: IMG + 'bolsa-palha-2.webp', alt: 'Detalhe do fecho da Bolsa Cesto' },
      ],
      description: 'Bolsa cesto com base trançada, aba estruturada e alça de mão.',
      details: ['Base trançada', 'Alça de mão'],
      variants: null,
    },
  ];

  /* ---------- Consultas e formatação ---------- */

  const cfg = ACSA.config.commerce;
  const money = new Intl.NumberFormat(cfg.locale, { style: 'currency', currency: cfg.currency });

  const AVAILABILITY = {
    disponivel: { label: 'Disponível', tone: 'ok', purchasable: true },
    'sob-encomenda': { label: 'Sob encomenda', tone: 'info', purchasable: true },
    esgotado: { label: 'Esgotado', tone: 'off', purchasable: false },
  };

  ACSA.catalog = {
    categories,
    products,

    getCategory: (id) => categories.find((c) => c.id === id) || null,
    getProduct: (slug) => products.find((p) => p.slug === slug) || null,
    byCategory: (id) => (id && id !== 'todos' ? products.filter((p) => p.category === id) : products.slice()),
    featured: () => products.filter((p) => p.featured),
    typeName(categoryId, typeId) {
      const cat = this.getCategory(categoryId);
      const type = cat && cat.types.find((t) => t.id === typeId);
      return type ? type.name : '';
    },

    hasPrice: (p) => typeof p.price === 'number' && Number.isFinite(p.price),
    formatMoney: (value) => money.format(value),
    formatPrice(p) {
      return this.hasPrice(p) ? money.format(p.price) : cfg.priceOnRequestLabel;
    },
    availability(p) {
      const known = AVAILABILITY[p.availability];
      if (known) return { ...known, known: true };
      return { label: cfg.availabilityUnknownLabel, tone: 'muted', purchasable: true, known: Boolean(cfg.showUnknownAvailability) };
    },
    isDemo: (p) => Boolean(ACSA.config.demoMode && p.demo),
  };
})(window.ACSA);
