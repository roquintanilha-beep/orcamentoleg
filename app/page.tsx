import fs from 'node:fs'
import path from 'node:path'
import { NormSelector } from '@/components/orcamentoleg/norm-selector'
import { OrcaMaisApp } from '@/components/orcamentoleg/orcamentoleg-app'
import { buildNormData, type RawArticle } from '@/lib/articles'
import { DEFAULT_NORM_ID, NORMS, getNorm } from '@/lib/norms/registry'

export const dynamic = 'force-dynamic'

type PageProps = {
  searchParams: Promise<{ norma?: string }>
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams
  const dataDir = path.join(process.cwd(), 'data')

  const availableNorms = NORMS.filter((n) => fs.existsSync(path.join(dataDir, n.file)))
  const currentNorm =
    availableNorms.find((n) => n.id === params.norma) ??
    availableNorms.find((n) => n.id === DEFAULT_NORM_ID) ??
    availableNorms[0] ??
    getNorm(DEFAULT_NORM_ID)!

  const raw = JSON.parse(
    fs.readFileSync(path.join(dataDir, currentNorm.file), 'utf-8'),
  ) as RawArticle[]

  const normData = buildNormData(currentNorm, raw)
  const data = {
    ...normData,
    themeIndex: Object.fromEntries(normData.themes.map((t) => [t.id, t.keys])),
  }

  return (
    <>
      <NormSelector
        norms={availableNorms.map((n) => ({
          id: n.id,
          short: n.short,
          title: n.title,
        }))}
        currentId={currentNorm.id}
      />
      <OrcaMaisApp key={currentNorm.id} data={data} />
    </>
  )
}
