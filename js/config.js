/**
 * ACSA — Configuração central
 * ---------------------------------------------------------------
 * Todas as informações da marca, contatos e regras comerciais ficam aqui.
 * Campos vazios ("") são tratados pelo site: o item correspondente
 * simplesmente não aparece, ou aparece como "em breve".
 * Nenhum dado de contato foi inventado — preencha com as informações reais.
 */
window.ACSA = window.ACSA || {};

window.ACSA.config = {
  brand: {
    name: 'ACSA',
    signature: 'A delicadeza está nos detalhes.',
    artisan: 'Juliana Menezes',
    description:
      'Ateliê de vestidos costurados à mão, um a um. Bijuterias e acessórios escolhidos com o mesmo cuidado.',
    collectionLabel: 'Coleção 01',
  },

  contact: {
    // Somente números, com DDI e DDD. Ex.: "5511999999999"
    whatsappNumber: '5551983308044',
    // Usuário sem o "@". Ex.: "acsa.boutique"
    instagramUser: 'jjulianamenezes',
    email: '',
    // Ex.: "Segunda a sexta, das 9h às 18h"
    serviceHours: '',
    // Ex.: "Atendimento online para todo o Brasil"
    serviceNote: '',
  },

  commerce: {
    currency: 'BRL',
    locale: 'pt-BR',
    // Exibido quando um produto ainda não tem preço cadastrado (price: null)
    priceOnRequestLabel: 'Valor sob consulta',
    // Exibido quando a disponibilidade ainda não foi definida (availability: null)
    availabilityUnknownLabel: 'Disponibilidade a confirmar',
    // false: a disponibilidade só aparece quando cadastrada no produto
    showUnknownAvailability: false,
    // Quantidade máxima por item na sacola
    maxQuantityPerItem: 10,
    cartStorageKey: 'acsa:sacola:v1',
  },

  // true exibe a etiqueta "exemplo" e avisos nas peças marcadas com demo: true.
  demoMode: false,

  newsletter: {
    // URL que recebe um POST com o campo "email" (ex.: Formspree, RD Station,
    // Mailchimp via função serverless). Vazio = cadastro ainda não ativo.
    endpoint: '',
  },

  // Textos das políticas. Enquanto vazios, a página informa que está em elaboração.
  policies: {
    privacidade: {
      title: 'Política de privacidade',
      content: '',
    },
    trocas: {
      title: 'Trocas e devoluções',
      content: '',
    },
  },

  // Lookbook em forma de livro (seção escura da página inicial).
  // Cada capítulo ocupa uma página dupla: foto à esquerda, texto à direita.
  lookbook: {
    title: 'Lookbook do ateliê',
    chapters: [
      {
        title: 'O vestido pêssego',
        subtitle: 'para dias de sol',
        text: 'Alças de amarrar, decote em V e uma saia em camadas de babados que acompanha cada passo. Leve, fluido e feito para ser visto em movimento.',
        image: 'assets/images/atelie/hero-vestido-pessego.webp',
        alt: 'Mulher com vestido longo cor de pêssego, alças de amarrar e saia em babados',
        link: '#/colecao/vestidos?tipo=longo',
        linkLabel: 'Ver vestidos longos',
      },
      {
        title: 'O vestido estampado',
        subtitle: 'para encontros especiais',
        text: 'Estampa em tons de rosa, mangas bufantes e um recorte na cintura marcado por fivela. Romântico sem perder a personalidade.',
        image: 'assets/images/atelie/essencia-estampa.webp',
        alt: 'Mulher com vestido estampado em tons de rosa e mangas bufantes',
        link: '#/colecao/vestidos',
        linkLabel: 'Ver os vestidos',
      },
      {
        title: 'O vestido de renda',
        subtitle: 'para o grande dia',
        text: 'Corpete bordado, decote ombro a ombro e saia de tule. Um vestido que pede tempo — e que guarda esse tempo em cada detalhe.',
        image: 'assets/images/atelie/hero-vestido-noiva.webp',
        alt: 'Vestido de noiva com renda bordada e saia de tule em manequim',
        link: '#encomenda',
        linkLabel: 'Como encomendar',
      },
      {
        title: 'Os detalhes',
        subtitle: 'onde tudo acontece',
        text: 'Babados sobrepostos, bordados aplicados à mão, acabamentos revisados antes da entrega. É aqui que um vestido deixa de ser só um vestido.',
        image: 'assets/images/atelie/detalhe-renda.webp',
        alt: 'Detalhe de renda bordada no corpete de um vestido',
        link: '#atelie',
        linkLabel: 'Conhecer o ateliê',
      },
    ],
  },

  // Crédito opcional exibido no rodapé (ex.: 'Fotografia: Nome do fotógrafo').
  photoCredit: '',
};
