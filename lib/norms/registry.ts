/**
 * Catálogo de normas do OrcamentoLeg.
 *
 * Para disponibilizar uma norma, basta salvar o arquivo JSON em `data/<file>`
 * no mesmo formato de `data/res1_cmo.json` (lista de { id, artigo, texto }).
 * O app detecta o arquivo automaticamente e passa a carregá-lo sob demanda.
 */

export type NormGroup = 'regimento' | 'constituicao' | 'leis' | 'ldo' | 'infralegal'

export type NormDef = {
  id: string
  /** Rótulo curto usado no seletor e nas remissões (ex: "CF/88"). */
  short: string
  /** Nome oficial completo. */
  title: string
  /** Ementa resumida. */
  description: string
  group: NormGroup
  /** Nome do arquivo dentro de `data/`. */
  file: string
  /** Como a norma se refere a si mesma ("desta Lei", "desta Resolução"). */
  selfName: string
  /**
   * Expressões que identificam a norma quando aparecem logo após um artigo
   * ("art. 166 da Constituição"). Use grupos não-capturantes.
   */
  qualifiers: string[]
  /**
   * Expressões com número explícito que identificam a norma mesmo sem artigo
   * ("LC 101/2000", "Lei nº 4.320"). Viram link para abrir a norma.
   */
  mentions?: string[]
  year?: number
}

export const GROUP_LABELS: Record<NormGroup, string> = {
  regimento: 'Congresso Nacional',
  constituicao: 'Constituição',
  leis: 'Leis e Leis Complementares',
  ldo: 'Diretrizes Orçamentárias',
  infralegal: 'Decretos e Portarias',
}

const N = String.raw`(?:n[º°o.]?\s*)?`

/**
 * Edições da LDO. Para trocar ou acrescentar um exercício, adicione um item
 * aqui e salve o arquivo correspondente em `data/`. A primeira entrada com
 * `current: true` é a referência para citações genéricas à "LDO".
 */
export const LDO_EDITIONS: { year: number; law?: string; current?: boolean }[] = [
  { year: 2026, current: true },
]

function ldoNorm(edition: (typeof LDO_EDITIONS)[number]): NormDef {
  const yy = String(edition.year)
  const qualifiers = [String.raw`LDO[\s/-]*(?:${yy}|${yy.slice(2)})\b`]
  if (edition.current) {
    qualifiers.push(String.raw`LDO\b`, String.raw`[Ll]ei de [Dd]iretrizes [Oo]rçamentárias(?:\s+(?:de|para)\s+${yy})?`)
  }
  if (edition.law) qualifiers.push(String.raw`Lei\s+${N}${edition.law.replace('.', String.raw`\.?`)}`)

  return {
    id: `ldo-${yy}`,
    short: `LDO ${yy}`,
    title: edition.law
      ? `Lei nº ${edition.law} — LDO ${yy}`
      : `Lei de Diretrizes Orçamentárias ${yy}`,
    description: `Diretrizes para a elaboração e a execução da Lei Orçamentária de ${yy}.`,
    group: 'ldo',
    file: `ldo_${yy}.json`,
    selfName: 'Lei',
    qualifiers,
    mentions: [String.raw`LDO[\s/-]*${yy}\b`],
    year: edition.year,
  }
}

export const NORMS: NormDef[] = [
  {
    id: 'res1',
    short: 'Res. 1/2006-CN',
    title: 'Resolução nº 1/2006-CN',
    description: 'Comissão Mista de Planos, Orçamentos Públicos e Fiscalização (CMO).',
    group: 'regimento',
    file: 'res1_cmo.json',
    selfName: 'Resolução',
    qualifiers: [String.raw`Resolução\s+${N}1,?\s+de\s+2006(?:-CN)?`, String.raw`Resolução\s+${N}1\/2006(?:-CN)?`],
    mentions: [String.raw`Resolução\s+${N}1\/2006(?:-CN)?`],
  },
  {
    id: 'cf88',
    short: 'CF/88',
    title: 'Constituição Federal de 1988',
    description: 'Constituição da República Federativa do Brasil.',
    group: 'constituicao',
    file: 'cf88.json',
    selfName: 'Constituição',
    qualifiers: [String.raw`Constituição(?:\s+Federal)?`, String.raw`CF(?:\/88)?\b`],
    mentions: [String.raw`CF\/88`],
  },
  {
    id: 'lrf',
    short: 'LRF (LC 101/2000)',
    title: 'Lei Complementar nº 101/2000',
    description: 'Lei de Responsabilidade Fiscal.',
    group: 'leis',
    file: 'lrf.json',
    selfName: 'Lei Complementar',
    qualifiers: [
      String.raw`Lei Complementar\s+${N}101\b`,
      String.raw`LC\s*${N}101\b`,
      String.raw`Lei de Responsabilidade Fiscal`,
      String.raw`LRF\b`,
    ],
    mentions: [
      String.raw`Lei Complementar\s+${N}101(?:\/2000|,\s+de\s+(?:4 de maio de\s+)?2000)`,
      String.raw`LC\s*${N}101(?:\/(?:20)?00)?\b`,
      String.raw`Lei de Responsabilidade Fiscal`,
    ],
  },
  {
    id: 'l4320',
    short: 'Lei 4.320/64',
    title: 'Lei nº 4.320/1964',
    description: 'Normas gerais de direito financeiro para orçamentos e balanços.',
    group: 'leis',
    file: 'lei_4320.json',
    selfName: 'Lei',
    qualifiers: [String.raw`Lei\s+${N}4\.?320\b`],
    mentions: [String.raw`Lei\s+${N}4\.?320(?:\/(?:19)?64|,\s+de\s+(?:17 de março de\s+)?1964)?`],
  },
  ...LDO_EDITIONS.map(ldoNorm),
  {
    id: 'lc200',
    short: 'LC 200/2023',
    title: 'Lei Complementar nº 200/2023',
    description: 'Regime fiscal sustentável (arcabouço fiscal).',
    group: 'leis',
    file: 'lc_200.json',
    selfName: 'Lei Complementar',
    qualifiers: [String.raw`Lei Complementar\s+${N}200\b`, String.raw`LC\s*${N}200\b`],
    mentions: [
      String.raw`Lei Complementar\s+${N}200(?:\/2023|,\s+de\s+(?:30 de agosto de\s+)?2023)`,
      String.raw`LC\s*${N}200(?:\/(?:20)?23)?\b`,
    ],
  },
  {
    id: 'lc210',
    short: 'LC 210/2024',
    title: 'Lei Complementar nº 210/2024',
    description: 'Proposição e execução de emendas parlamentares.',
    group: 'leis',
    file: 'lc_210.json',
    selfName: 'Lei Complementar',
    qualifiers: [String.raw`Lei Complementar\s+${N}210\b`, String.raw`LC\s*${N}210\b`],
    mentions: [
      String.raw`Lei Complementar\s+${N}210(?:\/2024|,\s+de\s+(?:25 de novembro de\s+)?2024)`,
      String.raw`LC\s*${N}210(?:\/(?:20)?24)?\b`,
    ],
  },
  {
    id: 'l10180',
    short: 'Lei 10.180/01',
    title: 'Lei nº 10.180/2001',
    description: 'Sistemas de Planejamento e Orçamento, Administração Financeira, Contabilidade e Controle Interno.',
    group: 'leis',
    file: 'lei_10180.json',
    selfName: 'Lei',
    qualifiers: [String.raw`Lei\s+${N}10\.?180\b`],
    mentions: [String.raw`Lei\s+${N}10\.?180(?:\/(?:20)?01|,\s+de\s+(?:6 de fevereiro de\s+)?2001)?`],
  },
  {
    id: 'dec93872',
    short: 'Dec. 93.872/86',
    title: 'Decreto nº 93.872/1986',
    description: 'Unificação dos recursos de caixa do Tesouro Nacional.',
    group: 'infralegal',
    file: 'decreto_93872.json',
    selfName: 'Decreto',
    qualifiers: [String.raw`Decreto\s+${N}93\.?872\b`],
    mentions: [String.raw`Decreto\s+${N}93\.?872(?:\/(?:19)?86|,\s+de\s+(?:23 de dezembro de\s+)?1986)?`],
  },
  {
    id: 'port163',
    short: 'Portaria 163/01',
    title: 'Portaria Interministerial STN/SOF nº 163/2001',
    description: 'Classificação da receita e da despesa (natureza).',
    group: 'infralegal',
    file: 'portaria_163.json',
    selfName: 'Portaria',
    qualifiers: [String.raw`Portaria(?:\s+Interministerial)?(?:\s+STN\/SOF)?\s+${N}163\b`],
    mentions: [String.raw`Portaria(?:\s+Interministerial)?(?:\s+STN\/SOF)?\s+${N}163(?:\/(?:20)?01|,\s+de\s+(?:4 de maio de\s+)?2001)?`],
  },
  {
    id: 'port42',
    short: 'Portaria 42/99',
    title: 'Portaria MOG nº 42/1999',
    description: 'Classificação funcional da despesa (funções e subfunções) e estrutura programática.',
    group: 'infralegal',
    file: 'portaria_42.json',
    selfName: 'Portaria',
    qualifiers: [String.raw`Portaria(?:\s+MOG)?\s+${N}42\b`],
    mentions: [String.raw`Portaria(?:\s+MOG)?\s+${N}42(?:\/(?:19)?99|,\s+de\s+(?:14 de abril de\s+)?1999)?`],
  },
]

export const DEFAULT_NORM_ID = 'res1'

export const NORMS_BY_ID = new Map(NORMS.map((n) => [n.id, n]))

export function getNorm(id: string): NormDef | undefined {
  return NORMS_BY_ID.get(id)
}
