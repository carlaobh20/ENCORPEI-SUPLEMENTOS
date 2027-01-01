/**
 * Encorpei Suplementos — Catálogo, especificações nutricionais, laudos e políticas
 * Pronto para hidratação remota via Supabase em js/supabase-service.js
 */
(function (global) {
  'use strict';

  const cfg = global.ENCORPEI_STORE_CONFIG || {};
  const SUBSCRIPTION_DISCOUNT = 0.15;
  const FREE_SHIPPING_THRESHOLD = cfg.freeShippingThreshold ?? 299.0;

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
      alt: 'Pote preto fosco de Creatina Pura 300g com a logo oficial Encorpei Suplementos',
      flavors: ['Sem sabor (100% Pura)'],
      batchCode: 'ENC-2601-CR',
      servingSize: '3g (1 dosador raso)',
      howToUse:
        'Dilua 3g em 200ml de água ou junto ao seu shake pós-treino, todos os dias, inclusive nos dias de descanso.',
      ingredients: 'Creatina monohidratada pura. Não contém glúten. Zero sódio, zero açúcar e zero corantes.',
      nutritionTable: [
        ['Valor energético', '0 kcal', '0%'],
        ['Creatina monohidratada', '3.000 mg', '*'],
        ['Carboidratos', '0 g', '0%'],
        ['Açúcares adicionados', '0 g', '0%'],
        ['Sódio', '0 mg', '0%'],
      ],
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
      alt: 'Embalagem stand-up preta fosca de Whey Protein 900g com a logo oficial Encorpei Suplementos',
      flavors: ['Chocolate Belga', 'Baunilha Bourbon', 'Morango'],
      batchCode: 'ENC-2601-WP',
      servingSize: '30g (2 dosadores)',
      howToUse:
        'Misture 30g em 200ml de água gelada ou bebida de sua preferência logo após o treino ou entre as refeições.',
      ingredients:
        'Proteína concentrada do soro do leite (WPC), proteína isolada do soro do leite (WPI), aroma idêntico ao natural e edulcorante estévia. Contém derivados de leite e soja. Não contém glúten.',
      nutritionTable: [
        ['Valor energético', '121 kcal', '6%'],
        ['Proteínas', '24 g', '48%'],
        ['BCAA (ocorrência natural)', '5,2 g', '*'],
        ['Carboidratos', '3,1 g', '1%'],
        ['Gorduras totais', '1,4 g', '2%'],
        ['Sódio', '68 mg', '3%'],
      ],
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
      alt: 'Pote compacto preto fosco de Pré-Treino 250g com a logo oficial Encorpei Suplementos',
      flavors: ['Frutas Vermelhas', 'Limão Siciliano'],
      batchCode: 'ENC-2601-PT',
      servingSize: '10g (1 dosador cheio)',
      howToUse:
        'Consuma 10g diluídos em 250ml de água gelada cerca de 20 a 30 minutos antes do treino. Evite consumir próximo ao horário de sono.',
      ingredients:
        'Beta-alanina, L-arginina, taurina, L-tirosina, cafeína anidra (200mg), vitaminas B6 e B12, acidulante ácido cítrico e aroma natural. Não contém glúten.',
      nutritionTable: [
        ['Valor energético', '12 kcal', '1%'],
        ['Beta-alanina', '2.000 mg', '*'],
        ['L-arginina', '1.500 mg', '*'],
        ['Taurina', '1.000 mg', '*'],
        ['Cafeína anidra', '200 mg', '*'],
      ],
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
      alt: 'Pote grande preto fosco de Hipercalórico Limpo 3kg com a logo oficial Encorpei Suplementos',
      flavors: ['Chocolate Belga', 'Baunilha Bourbon'],
      batchCode: 'ENC-2601-HL',
      servingSize: '120g (3 dosadores)',
      howToUse:
        'Bata 120g em 350ml de água ou leite de sua preferência entre as principais refeições para atingir seu superávit calórico diário.',
      ingredients:
        'Farinha de aveia fina, batata-doce em pó, proteína concentrada do soro do leite, peptídeos de colágeno hidrolisado, TCM, aroma natural e estévia. Contém glúten (aveia) e derivados de leite.',
      nutritionTable: [
        ['Valor energético', '468 kcal', '23%'],
        ['Carboidratos complexos', '76 g', '25%'],
        ['Proteínas', '30 g', '60%'],
        ['Açúcares adicionados', '0 g', '0%'],
        ['Fibras alimentares', '5,4 g', '22%'],
      ],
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
    alt: 'Caixa colecionadora preta fosca do Pack Protocolo Encorpei 30 Dias com a logo oficial Encorpei Suplementos sobre pedra ardósia',
    defaultFlavors: {
      whey: 'Chocolate Belga',
      pre: 'Frutas Vermelhas',
      hiper: 'Chocolate Belga',
    },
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
      defaultFlavorLabel: 'Whey Chocolate Belga • Pré Frutas Vermelhas',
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
      defaultFlavorLabel: 'Hiper Chocolate Belga • Whey Chocolate Belga',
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

  const BATCH_REPORTS = {
    'ENC-2601-CR': {
      batchCode: 'ENC-2601-CR',
      productName: 'Creatina Pura (300g)',
      purity: '99,4% de pureza (monohidratada)',
      microbiology: 'Aprovado (ausência de patógenos)',
      heavyMetals: 'Conforme RDC ANVISA',
      analyzedAt: '12/01/2026',
      labName: 'Laboratório Independente Certificado ISO/IEC 17025',
    },
    'ENC-2601-WP': {
      batchCode: 'ENC-2601-WP',
      productName: 'Whey Protein (900g)',
      purity: '24,1g de proteína por dose (30g)',
      microbiology: 'Aprovado (ausência de patógenos)',
      heavyMetals: 'Conforme RDC ANVISA',
      analyzedAt: '14/01/2026',
      labName: 'Laboratório Independente Certificado ISO/IEC 17025',
    },
    'ENC-2601-PT': {
      batchCode: 'ENC-2601-PT',
      productName: 'Pré-Treino (250g)',
      purity: 'Concentração de ativos 100% conforme rótulo',
      microbiology: 'Aprovado (ausência de patógenos)',
      heavyMetals: 'Conforme RDC ANVISA',
      analyzedAt: '15/01/2026',
      labName: 'Laboratório Independente Certificado ISO/IEC 17025',
    },
    'ENC-2601-HL': {
      batchCode: 'ENC-2601-HL',
      productName: 'Hipercalórico Limpo (3kg)',
      purity: 'Balanço macro 99,2% conforme tabela',
      microbiology: 'Aprovado (ausência de patógenos)',
      heavyMetals: 'Conforme RDC ANVISA',
      analyzedAt: '16/01/2026',
      labName: 'Laboratório Independente Certificado ISO/IEC 17025',
    },
  };

  const LEGAL_DOCS = {
    privacidade: {
      title: 'Política de Privacidade (LGPD)',
      sections: [
        {
          heading: 'Quais dados coletamos',
          body: 'Coletamos apenas os dados necessários para faturamento, entrega e atendimento do seu pedido (nome, e-mail, CPF, WhatsApp e endereço). Dados sensíveis de pagamento não ficam armazenados nos servidores da loja.',
        },
        {
          heading: 'Finalidade e segurança',
          body: 'Suas informações são utilizadas exclusivamente para emissão fiscal, rastreio logístico e suporte ao cliente, protegidas com políticas restritas de acesso (RLS) e criptografia em trânsito.',
        },
        {
          heading: 'Seus direitos',
          body: 'Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode solicitar confirmação, correção ou exclusão dos seus dados pelo e-mail sac@encorpei.com.br.',
        },
      ],
    },
    termos: {
      title: 'Termos de Uso',
      sections: [
        {
          heading: 'Pedidos e disponibilidade',
          body: 'Os pedidos estão sujeitos à confirmação de pagamento e disponibilidade de estoque. Os valores promocionais de Packs 360°, cupons e condições de frete grátis podem ser atualizados sem aviso prévio para compras futuras.',
        },
        {
          heading: 'Uso adequado dos suplementos',
          body: 'Os produtos ENCORPEI são suplementos alimentares e não substituem uma alimentação equilibrada. Não são medicamentos. Consulte sempre um nutricionista ou médico antes de iniciar qualquer protocolo.',
        },
        {
          heading: 'Atendimento e suporte',
          body: 'Nosso canal oficial de suporte opera de segunda a sexta, das 9h às 18h, através do e-mail sac@encorpei.com.br.',
        },
      ],
    },
    trocas: {
      title: 'Trocas, Devoluções e Reembolsos',
      sections: [
        {
          heading: 'Direito de arrependimento (7 dias)',
          body: 'Conforme o art. 49 do Código de Defesa do Consumidor, você tem até 7 dias corridos após o recebimento para desistir da compra, desde que os produtos estejam lacrados e na embalagem original sem violação do selo de segurança.',
        },
        {
          heading: 'Avaria ou erro no envio',
          body: 'Se a caixa chegar violada, avariada ou com item diferente do pedido, envie foto pelo e-mail sac@encorpei.com.br em até 48 horas. Providenciamos a substituição sem custo adicional.',
        },
        {
          heading: 'Prazo de estorno',
          body: 'Após recebimento e conferência da devolução, o reembolso via PIX ocorre em até 2 dias úteis e no cartão de crédito segue o fechamento da fatura da administradora.',
        },
      ],
    },
    assinatura: {
      title: 'Regras da Assinatura Mensal (-15%)',
      sections: [
        {
          heading: 'Desconto recorrente garantido',
          body: 'Assinando qualquer pilar individual, você garante 15% de desconto sobre o valor avulso e reposição automática a cada 30 dias para manter sua constância sem pausas.',
        },
        {
          heading: 'Sem fidelidade ou multas',
          body: 'Você pode pausar um envio, trocar o sabor, alterar a data de cobrança ou cancelar a assinatura a qualquer momento diretamente pelo nosso atendimento, sem taxas ou carência mínima.',
        },
      ],
    },
  };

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
        'Ao escolher a opção Assinatura no card do produto, você garante 15% de desconto imediato e reposição automática a cada 30 dias para manter sua constância sem interrupções. Você tem controle total: pode pausar, alterar a data de entrega ou cancelar quando quiser, sem taxas ou fidelidade.',
    },
    {
      id: 'faq-app',
      question: 'Como funciona o desconto exclusivo para assinantes do App Encorpei?',
      answer:
        'Quem assina o aplicativo Encorpei, com acompanhamento multidisciplinar de nutricionistas, personal trainers, fisioterapeutas e médicos, recebe benefício exclusivo direto na loja oficial. Use o cupom APPENCORPEI (12% OFF) no carrinho ou checkout para aplicar imediatamente.',
    },
    {
      id: 'faq-laudos',
      question: 'Os suplementos Encorpei possuem laudo de qualidade por lote?',
      answer:
        'Sim. Todos os lotes são produzidos em fábrica certificada em Boas Práticas de Fabricação (BPF) e submetidos a análises físico-químicas e microbiológicas independentes. Você pode consultar os laudos ativos diretamente na seção Qualidade, Ciência e Transparência.',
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
    BATCH_REPORTS,
    LEGAL_DOCS,
    FAQ_ITEMS,
  };
})(window);
