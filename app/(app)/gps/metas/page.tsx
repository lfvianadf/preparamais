import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { Target } from 'lucide-react'

export default function GpsMetasPage() {
  return (
    <div>
      <PageHeader title="Metas por posição" subtitle="GPS" />
      <EmptyState
        icon={Target}
        title="Metas ainda não configuradas"
        subtitle="Defina as metas de GPS por posição para comparar com os dados lançados."
      />
    </div>
  )
}
