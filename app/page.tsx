import { OrcaMaisApp } from '@/components/orcamentoleg/orcamentoleg-app'
import { buildNormData, type RawArticle } from '@/lib/articles'
import { DEFAULT_NORM_ID, getNorm } from '@/lib/norms/registry'
import res1Raw from '@/data/res1_cmo.json'

export default function Page() {
  const norm = getNorm(DEFAULT_NORM_ID)!
  const normData = buildNormData(norm, res1Raw as RawArticle[])
  const data = {
    ...normData,
    themeIndex: Object.fromEntries(normData.themes.map((t) => [t.id, t.keys])),
  }

  return <OrcaMaisApp data={data} />
}
