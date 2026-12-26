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
  ];

  const PROTOCOL_BUNDLE = {
    id: 'protocolo-30-dias',
    name: 'Pack Protocolo Encorpei 30 Dias',
    shortName: 'Protocolo 360°',
    subtitle: 'Caixa Colecionadora Black & Gold (4 Pilares + Guia)',
    compareAtPrice: 769.6,
    price: 619.9,
    freeShipping: true,
    installments: 6,
    image: 'assets/images/protocolo-box.jpg',
    alt: 'Caixa colecionadora preta e dourada do Pack Protocolo Encorpei 30 Dias sobre pedra ardósia',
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

  const SECONDARY_PACKS = [
    {
      id: 'pack-forca-definicao',
      name: 'Pack Força & Definição 360°',
      subtitle: 'Performance, foco e massa magra sem excesso calórico',
      compareAtPrice: 519.7,
      price: 439.9,
      freeShipping: true,
      installments: 6,
      image: 'assets/images/hero-pack.jpg',
      alt: 'Pack Força e Definição 360 Encorpei com Whey Protein, Creatina Pura e Pré-Treino',
      items: [
        '1x Whey Protein (900g)',
        '1x Creatina Pura (300g)',
        '1x Pré-Treino (250g)',
        'Guia digital de protocolo 360°',
      ],
    },
    {
      id: 'pack-massa-limpa',
      name: 'Pack Massa Limpa 360°',
      subtitle: 'Superávit inteligente, volume sólido e força contínua',
      compareAtPrice: 609.7,
      price: 509.9,
      freeShipping: true,
      installments: 6,
      image: 'assets/images/hipercalorico-limpo.jpg',
      alt: 'Pack Massa Limpa 360 Encorpei com Hipercalórico Limpo 3kg, Whey Protein e Creatina Pura',
      items: [
        '1x Hipercalórico Limpo (3kg)',
        '1x Whey Protein (900g)',
        '1x Creatina Pura (300g)',
        'Guia digital de protocolo 360°',
      ],
    },
  ];

  const VISION_360_NODES = [
    {
      id: 'all',
      angle: 360,
      label: 'Visão 360°',
      kicker: 'Comando integral • 360°',
      title: 'Um pote isolado não transforma o todo.',
      isolatedRisk:
        'Tomar apenas um suplemento solto deixa gargalos na energia, na força, no aporte calórico ou na recuperação.',
      commandBenefit:
        'No Pack 360°, energia, força, síntese proteica e acompanhamento clínico trabalham sincronizados durante os 30 dias.',
      synergy:
        'Pré-Treino + Creatina Pura + Whey Protein + Hipercalórico Limpo + App Encorpei',
      packId: 'protocolo-30-dias',
      ctaLabel: 'Garantir o Pack 360° completo',
    },
    {
      id: 'energia',
      angle: 0,
      label: 'Energia & Foco',
      kicker: 'Quadrante 0° • Ignição',
      title: 'Intensidade real desde a primeira série.',
      isolatedRisk:
        'Estimulante sem base proteica e calórica gera cansaço acumulado e queda de rendimento na semana seguinte.',
      commandBenefit:
        'O Pré-Treino (250g) ativa foco e vasodilatação para elevar a qualidade mecânica do treino dentro do protocolo completo.',
      synergy: 'Pilar: Pré-Treino (250g) integrado ao Pack Força & Definição 360°',
      packId: 'pack-forca-definicao',
      ctaLabel: 'Ver Pack Força & Definição 360°',
    },
    {
      id: 'forca',
      angle: 90,
      label: 'Força & Carga',
      kicker: 'Quadrante 90° • Potência',
      title: 'Progressão de carga com densidade real.',
      isolatedRisk:
        'Creatina isolada sem proteína adequada limita a conversão da força extra em massa magra consistente.',
      commandBenefit:
        'A Creatina Pura (300g) sustenta o estoque celular de energia para mais repetições e evolução semanal mensurável.',
      synergy: 'Pilar: Creatina Pura (300g) presente em todos os Packs 360°',
      packId: 'protocolo-30-dias',
      ctaLabel: 'Garantir o Pack 360° completo',
    },
    {
      id: 'construcao',
      angle: 180,
      label: 'Recuperação',
      kicker: 'Quadrante 180° • Reconstrução',
      title: 'Síntese muscular limpa após cada estímulo.',
      isolatedRisk:
        'Treinar pesado sem janela proteica e constância desacelera a recuperação e aumenta o desgaste.',
      commandBenefit:
        'O Whey Protein (900g) concentrado e isolado entrega 24g de proteína limpa para reconstruir fibras sem desconforto.',
      synergy: 'Pilar: Whey Protein (900g) sincronizado com a dieta do App Encorpei',
      packId: 'pack-forca-definicao',
      ctaLabel: 'Ver Pack Força & Definição 360°',
    },
    {
      id: 'base',
      angle: 270,
      label: 'Base & Saúde',
      kicker: 'Quadrante 270° • Longevidade',
      title: 'Superávit limpo e direção multidisciplinar.',
      isolatedRisk:
        'Aumentar calorias com açúcar ou treinar sem acompanhamento clínico gera ganho de gordura e estagnação.',
      commandBenefit:
        'Hipercalórico Limpo (3kg) + time de nutricionistas, personais, fisioterapeutas e médicos no App Encorpei fecham o ciclo 360°.',
      synergy: 'Pilar: Hipercalórico Limpo (3kg) + Ecossistema Clínico Encorpei',
      packId: 'pack-massa-limpa',
      ctaLabel: 'Ver Pack Massa Limpa 360°',
    },
  ];

  const FAQ_ITEMS = [
    {
      id: 'faq-envio',
      question: 'Por que escolher um Pack 360° em vez de um suplemento isolado?',
      answer:
        'Um suplemento solto atua em apenas uma etapa do treino. Quando você comanda o corpo em 360°, energia (Pré-Treino), força (Creatina Pura), recuperação (Whey Protein) e aporte limpo (Hipercalórico Limpo) trabalham juntos para eliminar gargalos, com economia de até R$ 149,70 e frete grátis em todos os Packs 360°.',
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
    SECONDARY_PACKS,
    VISION_360_NODES,
    FAQ_ITEMS,
  };
})(window);
