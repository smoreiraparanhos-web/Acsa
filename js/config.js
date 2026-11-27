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
      'Boutique feminina de vestidos confeccionados à mão por Juliana Menezes, bijuterias e acessórios escolhidos com cuidado.',
    collectionLabel: 'Coleção 01',
  },

  contact: {
    // Somente números, com DDI e DDD. Ex.: "5511999999999"
    whatsappNumber: '',
    // Usuário sem o "@". Ex.: "acsa.boutique"
    instagramUser: '',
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
    // Quantidade máxima por item na sacola
    maxQuantityPerItem: 10,
    cartStorageKey: 'acsa:sacola:v1',
  },

  // Quando true, os produtos marcados com demo: true recebem o selo "Exemplo".
  demoMode: true,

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

  // Crédito das fotografias demonstrativas. Remova quando usar fotos próprias.
  photoCredit: 'Fotografias demonstrativas: Unsplash',
};
