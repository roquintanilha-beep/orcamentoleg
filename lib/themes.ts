export type ThemeDef = {
  id: string
  title: string
  description: string
  ranges: [from: string, to: string][]
  keywords?: string[]
}

export const THEMES: ThemeDef[] = [
  {
    id: 'competencia',
    title: 'Competência da CMO',
    description: 'Atribuições da Comissão e meios para exercê-las.',
    ranges: [['1', '4']],
  },
  {
    id: 'composicao',
    title: 'Composição e Instalação',
    description: 'Número de membros, proporcionalidade, indicação e instalação.',
    ranges: [['5', '11']],
  },
  {
    id: 'direcao',
    title: 'Direção e Presidência',
    description: 'Presidente, Vice-Presidentes e competências da Presidência.',
    ranges: [['12', '15']],
  },
  {
    id: 'relatoria',
    title: 'Relatoria',
    description: 'Indicação dos relatores e atribuições do Relator-Geral e Setoriais.',
    ranges: [
      ['16', '17'],
      ['58', '74'],
    ],
  },
  {
    id: 'comites',
    title: 'Comitês',
    description: 'Comitês permanentes e de assessoramento.',
    ranges: [
      ['18', '25'],
      ['27', '27'],
    ],
  },
  {
    id: 'quorum',
    title: 'Quórum e Votação',
    description: 'Deliberação, verificação de presença e maiorias exigidas.',
    ranges: [
      ['75', '81'],
      ['134', '139'],
    ],
    keywords: ['quórum', 'maioria absoluta', 'maioria simples'],
  },
  {
    id: 'emendas',
    title: 'Emendas',
    description: 'Emendas à receita, à despesa, de comissão, bancada e individuais.',
    ranges: [
      ['25', '25'],
      ['31', '32'],
      ['37', '50-A'],
      ['87', '91'],
      ['97', '100'],
      ['108', '109'],
      ['140', '147'],
    ],
  },
  {
    id: 'ppa',
    title: 'PPA',
    description: 'Projeto de lei do Plano Plurianual.',
    ranges: [['93', '105']],
  },
  {
    id: 'ldo',
    title: 'LDO',
    description: 'Projeto de lei de Diretrizes Orçamentárias.',
    ranges: [['83', '92']],
  },
  {
    id: 'loa',
    title: 'LOA',
    description: 'Projeto de lei Orçamentária Anual: áreas temáticas a prazos.',
    ranges: [['26', '82']],
  },
  {
    id: 'creditos',
    title: 'Créditos Adicionais',
    description: 'Projetos de créditos adicionais e créditos extraordinários por MP.',
    ranges: [['106', '112']],
  },
  {
    id: 'prazos',
    title: 'Prazos',
    description: 'Calendários de tramitação e demais prazos da Resolução.',
    ranges: [
      ['82', '82'],
      ['92', '92'],
      ['105', '105'],
      ['112', '112'],
      ['114', '114'],
      ['116', '116'],
      ['120', '120'],
    ],
    keywords: ['prazo'],
  },
  {
    id: 'receita',
    title: 'Receita',
    description: 'Avaliação da receita, emendas e relatório da receita.',
    ranges: [
      ['23', '23'],
      ['30', '34'],
    ],
  },
  {
    id: 'parecer',
    title: 'Parecer Preliminar',
    description: 'Parecer preliminar da LOA, LDO e PPA.',
    ranges: [
      ['51', '55'],
      ['85', '86'],
      ['102', '102'],
    ],
  },
  {
    id: 'audiencias',
    title: 'Audiências Públicas',
    description: 'Debates com órgãos públicos e sociedade civil.',
    ranges: [
      ['4', '4'],
      ['29', '29'],
      ['84', '84'],
    ],
    keywords: ['audiência pública', 'audiências públicas'],
  },
  {
    id: 'fiscalizacao',
    title: 'Fiscalização e Gestão Fiscal',
    description: 'Acompanhamento da execução orçamentária e financeira.',
    ranges: [
      ['22', '22'],
      ['117', '120'],
    ],
  },
  {
    id: 'obras',
    title: 'Obras com Irregularidades',
    description: 'Obras e serviços com indícios de irregularidades graves.',
    ranges: [
      ['24', '24'],
      ['121', '125'],
    ],
  },
  {
    id: 'contas',
    title: 'Contas e Planos Nacionais',
    description: 'Apreciação das contas e de planos e programas nacionais.',
    ranges: [['113', '116']],
  },
  {
    id: 'disposicoes',
    title: 'Disposições Gerais e Finais',
    description: 'Regras gerais de apreciação e disposições transitórias.',
    ranges: [
      ['126', '133'],
      ['148', '161'],
    ],
  },
]

export const THEMES_BY_NORM: Record<string, ThemeDef[]> = {
  res1: THEMES,

  cf88: [
    {
      id: 'cf-orcamento',
      title: 'Finanças Públicas e Orçamento',
      description: 'PPA, LDO, LOA, vedações orçamentárias e créditos adicionais.',
      ranges: [['163', '169']],
    },
    {
      id: 'cf-emendas',
      title: 'Emendas Parlamentares',
      description: 'Emendas individuais, de bancada, transferências especiais e execução impositiva.',
      ranges: [['166', '166-A']],
      keywords: ['emenda individual', 'emendas individuais', 'bancada', 'transferência especial'],
    },
    {
      id: 'cf-fiscalizacao',
      title: 'Fiscalização e TCU',
      description: 'Fiscalização contábil, financeira, orçamentária e competências do TCU.',
      ranges: [['70', '75']],
    },
    {
      id: 'cf-reparticao',
      title: 'Repartição de Receitas',
      description: 'Transferências constitucionais, FPE, FPM e repartição tributária.',
      ranges: [['157', '162']],
    },
    {
      id: 'cf-vinculacoes',
      title: 'Saúde e Educação (Mínimos)',
      description: 'Aplicação mínima de recursos em saúde e manutenção do ensino.',
      ranges: [
        ['198', '198'],
        ['212', '212-A'],
      ],
    },
    {
      id: 'cf-pessoal',
      title: 'Despesa com Pessoal',
      description: 'Limites constitucionais de gastos com pessoal ativo e inativo.',
      ranges: [['169', '169']],
    },
  ],

  lrf: [
    {
      id: 'lrf-planejamento',
      title: 'Planejamento (LDO e LOA)',
      description: 'Anexo de Metas Fiscais, Riscos Fiscais e limitação de empenho.',
      ranges: [['4', '10']],
    },
    {
      id: 'lrf-receita',
      title: 'Receita e Renúncia',
      description: 'Previsão, arrecadação e compensação de renúncia de receita.',
      ranges: [['11', '14']],
    },
    {
      id: 'lrf-despesa',
      title: 'Geração de Despesa',
      description: 'Estimativa de impacto orçamentário-financeiro e despesa obrigatória.',
      ranges: [['15', '17']],
    },
    {
      id: 'lrf-pessoal',
      title: 'Despesa com Pessoal',
      description: 'Definição, limites globais, repartição e controle de pessoal.',
      ranges: [['18', '23']],
    },
    {
      id: 'lrf-divida',
      title: 'Dívida e Operações de Crédito',
      description: 'Endividamento, operações de crédito, ARO e restos a pagar.',
      ranges: [['29', '42']],
    },
    {
      id: 'lrf-transparencia',
      title: 'Transparência, RREO e RGF',
      description: 'Prestação de contas, relatórios fiscais e fiscalização da gestão.',
      ranges: [['48', '59']],
    },
  ],

  l4320: [
    {
      id: '4320-orcamento',
      title: 'Lei de Orçamento e Receita/Despesa',
      description: 'Princípios orçamentários, categorias econômicas e proposta orçamentária.',
      ranges: [['1', '33']],
    },
    {
      id: '4320-creditos',
      title: 'Exercício e Créditos Adicionais',
      description: 'Regime de exercício financeiro e créditos suplementares, especiais e extraordinários.',
      ranges: [['34', '46']],
    },
    {
      id: '4320-execucao',
      title: 'Execução da Despesa',
      description: 'Empenho, liquidação, pagamento e suprimento de fundos.',
      ranges: [['58', '70']],
    },
    {
      id: '4320-controle',
      title: 'Controle da Execução',
      description: 'Controle interno e externo da execução orçamentária.',
      ranges: [['75', '82']],
    },
    {
      id: '4320-contabilidade',
      title: 'Contabilidade e Balanços',
      description: 'Escrituração contábil, balanço orçamentário, financeiro e patrimonial.',
      ranges: [['83', '106']],
    },
  ],

  'ldo-2026': [
    {
      id: 'ldo-metas',
      title: 'Metas e Prioridades Fiscais',
      description: 'Meta de resultado primário, prioridades e diretrizes gerais.',
      ranges: [],
      keywords: ['meta fiscal', 'resultado primário', 'metas e prioridades'],
    },
    {
      id: 'ldo-emendas',
      title: 'Emendas Parlamentares',
      description: 'Regras de indicação, impedimentos técnicos e execução de emendas.',
      ranges: [],
      keywords: ['emenda individual', 'emenda de bancada', 'emenda de comissão', 'impedimento de ordem técnica'],
    },
    {
      id: 'ldo-execucao',
      title: 'Execução e Contingenciamento',
      description: 'Limitação de empenho, restos a pagar e cronograma de desembolso.',
      ranges: [],
      keywords: ['limitação de empenho', 'contingenciamento', 'restos a pagar'],
    },
    {
      id: 'ldo-pessoal',
      title: 'Pessoal e Encargos',
      description: 'Provimento de cargos, reajustes e limites de despesas com pessoal.',
      ranges: [],
      keywords: ['despesa com pessoal', 'provimento de cargos'],
    },
    {
      id: 'ldo-transferencias',
      title: 'Transferências e Convênios',
      description: 'Transferências voluntárias, convênios e parcerias com entes e entidades.',
      ranges: [],
      keywords: ['transferência voluntária', 'transferências voluntárias', 'convênio'],
    },
  ],

  lc200: [
    {
      id: 'lc200-limites',
      title: 'Limites de Despesa Primária',
      description: 'Regras de crescimento real da despesa e exceções ao limite.',
      ranges: [['3', '5']],
    },
    {
      id: 'lc200-gatilhos',
      title: 'Mecanismos de Ajuste e Gatilhos',
      description: 'Vedações e medidas de contenção em caso de descumprimento da meta.',
      ranges: [['6', '8']],
    },
    {
      id: 'lc200-investimentos',
      title: 'Piso de Investimentos',
      description: 'Valor mínimo de investimentos públicos e excesso de resultado primário.',
      ranges: [['9', '10']],
      keywords: ['investimento'],
    },
  ],

  lc210: [
    {
      id: 'lc210-bancada',
      title: 'Emendas de Bancada',
      description: 'Critérios, projetos estruturantes e indicação por bancadas estaduais.',
      ranges: [],
      keywords: ['bancada'],
    },
    {
      id: 'lc210-comissao',
      title: 'Emendas de Comissão',
      description: 'Regras de proposição, aprovação e destinação por comissões permanentes.',
      ranges: [],
      keywords: ['comissão'],
    },
    {
      id: 'lc210-transparencia',
      title: 'Transparência e Impedimentos',
      description: 'Rastreabilidade, planos de trabalho e impedimentos de ordem técnica.',
      ranges: [],
      keywords: ['transparência', 'rastreabilidade', 'impedimento'],
    },
  ],

  l10180: [
    {
      id: '10180-planejamento',
      title: 'Planejamento e Orçamento',
      description: 'Sistema de Planejamento e de Orçamento Federal.',
      ranges: [['2', '7']],
    },
    {
      id: '10180-financeira',
      title: 'Administração Financeira',
      description: 'Sistema de Administração Financeira Federal.',
      ranges: [['8', '13']],
    },
    {
      id: '10180-contabilidade',
      title: 'Contabilidade Federal',
      description: 'Sistema de Contabilidade Federal.',
      ranges: [['14', '18']],
    },
    {
      id: '10180-controle',
      title: 'Controle Interno',
      description: 'Sistema de Controle Interno do Poder Executivo Federal.',
      ranges: [['19', '25']],
    },
  ],

  dec93872: [
    {
      id: 'dec-caixa',
      title: 'Caixa Único e Tesouro',
      description: 'Unificação dos recursos de caixa e movimentação financeira.',
      ranges: [['1', '10']],
    },
    {
      id: 'dec-empenho',
      title: 'Empenho, Liquidação e Pagamento',
      description: 'Estágios da despesa pública e normas de execução.',
      ranges: [['23', '44']],
    },
    {
      id: 'dec-suprimento',
      title: 'Suprimento de Fundos',
      description: 'Concessão, aplicação e prestação de contas de suprimento de fundos.',
      ranges: [['45', '47']],
      keywords: ['suprimento de fundos'],
    },
    {
      id: 'dec-restos',
      title: 'Restos a Pagar e DEA',
      description: 'Inscrição, validade de restos a pagar e despesas de exercícios anteriores.',
      ranges: [['67', '70']],
      keywords: ['restos a pagar', 'exercícios anteriores'],
    },
  ],

  port163: [
    {
      id: 'p163-despesa',
      title: 'Natureza da Despesa',
      description: 'Categorias econômicas, grupos, modalidades de aplicação e elementos.',
      ranges: [],
      keywords: ['natureza da despesa', 'modalidade de aplicação', 'elemento de despesa'],
    },
    {
      id: 'p163-receita',
      title: 'Classificação da Receita',
      description: 'Receitas correntes, de capital e detalhamento por natureza.',
      ranges: [],
      keywords: ['classificação da receita', 'receita corrente', 'receita de capital'],
    },
  ],

  port42: [
    {
      id: 'p42-funcao',
      title: 'Funções e Subfunções',
      description: 'Classificação funcional da despesa pública.',
      ranges: [],
      keywords: ['função', 'subfunção'],
    },
    {
      id: 'p42-programas',
      title: 'Programas, Projetos e Atividades',
      description: 'Estrutura programática e operações especiais.',
      ranges: [],
      keywords: ['programa', 'projeto', 'atividade', 'operação especial'],
    },
  ],
}
