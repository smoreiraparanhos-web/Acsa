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
      'Vestidos feitos à mão por Juliana Menezes, um a um. Bijuterias e acessórios escolhidos com o mesmo cuidado.',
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

  // Crédito opcional exibido no rodapé (ex.: 'Fotografia: Nome do fotógrafo').
  photoCredit: '',
};
