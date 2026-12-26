/**
 * Encorpei Suplementos - Catálogo e dados institucionais
 * Pronto para substituição/hidratação via Supabase em js/supabase-service.js
 */
(function (global) {
  'use strict';

  const SUBSCRIPTION_DISCOUNT = 0.15;
  const FREE_SHIPPING_THRESHOLD = 299.0;

  const PRODUCTS = [
    {
      id: 'creatina-pura',
      name: 'Creatina Pura (300g)',
      shortName: 'Creatina Pura',
      weight: '300g',
      meta: '300g • 100 doses • Pureza clínica',
      description: '100% Monohidratada. Força, volume e explosão muscular.',
      price: 139.9,
      subscriptionPrice: 118.9,
      image: 'assets/images/creatina-pura.jpg',
      alt: 'Pote preto fosco de Creatina Pura 300g Encorpei com logo dourado metálico',
    },
    {
      id: 'whey-protein',
      name: 'Whey Protein (900g)',
      shortName: 'Whey Protein',
      weight: '900g',
      meta: '900g • 24g de proteína por dose',
      description: 'Concentrado & Isolado. Recuperação e construção estrutural.',
      price: 219.9,
      subscriptionPrice: 186.9,
      image: 'assets/images/whey-protein.jpg',
      alt: 'Embalagem stand-up preta fosca de Whey Protein 900g Encorpei com logo dourado',
    },
    {
      id: 'hipercalorico-limpo',
      name: 'Hipercalórico Limpo (3kg)',
      shortName: 'Hipercalórico Limpo',
      weight: '3kg',
      meta: '3kg • Carboidratos complexos • Alto aporte',
      description: 'Superávit calórico inteligente, sem excesso de açúcar.',
      price: 249.9,
      subscriptionPrice: 212.4,
      image: 'assets/images/hipercalorico-limpo.jpg',
      alt: 'Pote grande preto fosco de Hipercalórico Limpo 3kg Encorpei com logo dourado',
    },
    {
      id: 'pre-treino',
      name: 'Pré-Treino (250g)',
      shortName: 'Pré-Treino',
      weight: '250g',
      meta: '250g • Foco limpo • Alta performance',
      description: 'Energia limpa, foco e vasodilatação do início ao fim.',
      price: 159.9,
      subscriptionPrice: 135.9,
      image: 'assets/images/pre-treino.jpg',
      alt: 'Pote compacto preto fosco de Pré-Treino 250g Encorpei com logo dourado',
    },
  ];

  const PROTOCOL_BUNDLE = {
    id: 'protocolo-30-dias',
    name: 'Protocolo Encorpei 30 Dias',
    shortName: 'Protocolo 30 Dias',
    subtitle: 'Caixa Colecionadora Black & Gold (4 Pilares + Guia)',
    compareAtPrice: 769.6,
    price: 619.9,
    freeShipping: true,
    installments: 6,
    image: 'assets/images/protocolo-box.jpg',
    alt: 'Caixa colecionadora preta e dourada do Protocolo Encorpei 30 Dias sobre pedra ardósia',
    contents: [
      'Whey Protein (900g) para síntese e recuperação muscular diária',
      'Hipercalórico Limpo (3kg) com carboidratos complexos de baixo impacto glicêmico',
      'Creatina Pura (300g) 100% monohidratada com pureza laboratorial',
      'Pré-Treino (250g) para energia limpa, foco e vasodilatação',
      'Caixa colecionadora rígida Black & Gold com acabamento fosco',
      'Guia impresso de Protocolo 30 Dias com horários e doses sugeridas',
      'Acesso prioritário ao benefício de membro no App Encorpei',
    ],
  };

  const FAQ_ITEMS = [
    {
      id: 'faq-envio',
      question: 'Qual é o prazo de envio e entrega para a minha região?',
      answer:
        'Pedidos confirmados até as 14h (dias úteis) são separados e despachados no mesmo dia a partir do nosso centro de distribuição. O prazo médio varia de 2 a 4 dias úteis para capitais do Sudeste e Sul, e de 5 a 9 dias úteis para as demais regiões do Brasil, com código de rastreamento enviado por e-mail e WhatsApp. Compras acima de R$ 299,00 ou com o Protocolo 30 Dias contam com frete grátis.',
    },
    {
      id: 'faq-assinatura',
      question: 'Como funciona a assinatura recorrente com 15% OFF?',
      answer:
        'Ao escolher a opção Assinatura no card do produto, você garante 15% de desconto imediato e reposição automática a cada 30 dias para manter sua constância sem interrupções. Você tem controle total: pode pausar, alterar a data de entrega ou cancelar quando quiser diretamente na sua conta, sem taxas ou fidelidade.',
    },
    {
      id: 'faq-app',
      question: 'Como funciona o desconto exclusivo para assinantes do App Encorpei?',
      answer:
        'Quem assina o aplicativo Encorpei, com acompanhamento multidisciplinar de nutricionistas, personal trainers, fisioterapeutas e médicos, recebe um benefício exclusivo aplicado diretamente na loja oficial. Basta validar o mesmo e-mail da sua assinatura do app no checkout para desbloquear condições diferenciadas em toda a linha Black & Gold.',
    },
    {
      id: 'faq-laudos',
      question: 'Os suplementos Encorpei possuem laudo de qualidade por lote?',
      answer:
        'Sim. Todos os lotes da linha Encorpei são produzidos em fábrica certificada em Boas Práticas de Fabricação (BPF) e submetidos a análises físico-químicas e microbiológicas independentes. Cada embalagem traz identificação de lote para rastreabilidade completa de origem e concentração.',
    },
    {
      id: 'faq-atacado',
      question: 'Como faço para revender a linha Encorpei na minha loja, academia ou farmácia?',
      answer:
        'Atendemos lojistas, redes de academias, farmácias e consultórios em todo o Brasil com tabela progressiva, pedido mínimo flexível e material visual de exposição alinhado ao padrão Black & Gold. Clique em "Solicitar tabela de atacado" na seção B2B e preencha seus dados para receber a proposta comercial via WhatsApp.',
    },
  ];

  global.ENCORPEI_DATA = {
    SUBSCRIPTION_DISCOUNT,
    FREE_SHIPPING_THRESHOLD,
    PRODUCTS,
    PROTOCOL_BUNDLE,
    FAQ_ITEMS,
  };
})(window);
