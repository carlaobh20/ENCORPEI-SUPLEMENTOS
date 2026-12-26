/**
 * Encorpei Suplementos — Configuração operacional da loja
 * Preencha whatsappNumber (E.164, ex: '5531999999999') e pixKey quando ativar vendas reais.
 */
(function (global) {
  'use strict';

  const STORE_CONFIG = {
    brandName: 'ENCORPEI Suplementos',
    commercialEmail: 'comercial@encorpei.com.br',
    supportEmail: 'sac@encorpei.com.br',
    whatsappNumber: '', // ex: '5531999999999'
    pixKey: '', // ex: CNPJ, e-mail ou chave aleatória do recebedor
    pixReceiverName: 'ENCORPEI Suplementos',
    pixDiscountRate: 0.05, // 5% OFF adicional no PIX
    maxInstallments: 6, // até 6x sem juros no cartão
    freeShippingThreshold: 299.0,
    shippingRates: {
      // Regiões Sul/Sudeste (CEP iniciando em 0, 1, 2, 3, 8, 9)
      near: {
        pac: { label: 'Envio Padrão (PAC)', price: 19.9, days: '2 a 4 dias úteis' },
        sedex: { label: 'Expresso (Sedex)', price: 34.9, days: '1 a 2 dias úteis' },
      },
      // Demais regiões (CEP iniciando em 4, 5, 6, 7)
      far: {
        pac: { label: 'Envio Padrão (PAC)', price: 29.9, days: '5 a 9 dias úteis' },
        sedex: { label: 'Expresso (Sedex)', price: 49.9, days: '2 a 4 dias úteis' },
      },
    },
    coupons: {
      CEO360: {
        code: 'CEO360',
        percent: 0.1,
        label: '10% OFF • Comando 360°',
      },
      APPENCORPEI: {
        code: 'APPENCORPEI',
        percent: 0.12,
        label: '12% OFF • Assinante App Encorpei',
      },
      PRIMEIRACOMPRA: {
        code: 'PRIMEIRACOMPRA',
        percent: 0.08,
        label: '8% OFF • Primeira Compra',
      },
    },
  };

  global.ENCORPEI_STORE_CONFIG = STORE_CONFIG;
})(window);
