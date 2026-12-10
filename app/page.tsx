import { OrcaMaisApp } from '@/components/orcamais/orcamais-app'
import { getResolutionData } from '@/lib/articles'

export default function Page() {
  const data = getResolutionData()
  return <OrcaMaisApp data={data} />
}
