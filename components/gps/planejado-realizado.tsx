import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { cn } from '@/lib/utils'
import { Target } from 'lucide-react'

interface PlanejadoRow {
  atletaId: string
  nome: string
  posicao: string
  distanceReal: number
  distanceMeta: number | null
  daiReal: number
  daiMeta: number | null
  sprintsReal: number
  sprintsMeta: number | null
  acoesReal: number
  acoesMeta: number | null
}

function celula(real: number, meta: number | null) {
  if (meta === null || meta === 0) return real.toFixed(0)
  const abaixo = real < meta
  return (
    <span className={cn(!abaixo && 'font-bold')}>
      {real.toFixed(0)} / {meta.toFixed(0)}
    </span>
  )
}

export function PlanejadoRealizado({ rows }: { rows: PlanejadoRow[] }) {
  if (rows.length === 0) {
    return (
      <EmptyState
        icon={Target}
        title="Sem dados nesta semana"
        subtitle="Lance dados de GPS e configure metas por posição para comparar."
      />
    )
  }

  return (
    <DataTable
      rowKey={(row) => row.atletaId}
      data={rows}
      columns={[
        { header: 'Atleta', cell: (row) => row.nome },
        { header: 'Posição', cell: (row) => row.posicao },
        { header: 'Dist. real / meta (km)', cell: (row) => celula(row.distanceReal, row.distanceMeta) },
        { header: 'DAI real / meta (m)', cell: (row) => celula(row.daiReal, row.daiMeta) },
        { header: 'Sprints real / meta', cell: (row) => celula(row.sprintsReal, row.sprintsMeta) },
        { header: 'Ações real / meta', cell: (row) => celula(row.acoesReal, row.acoesMeta) },
      ]}
    />
  )
}
