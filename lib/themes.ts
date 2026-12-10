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

/** Índices temáticos por norma. Normas sem entrada exibem o índice vazio. */
export const THEMES_BY_NORM: Record<string, ThemeDef[]> = {
  res1: THEMES,
}
