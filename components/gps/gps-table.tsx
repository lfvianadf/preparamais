import { DataTable } from '@/components/shared/data-table'
import type { Database } from '@/types/database.types'

type GpsDado = Database['public']['Tables']['gps_dados']['Row']
type Atleta = Database['public']['Tables']['atletas']['Row']

interface GpsTableProps {
  dados: GpsDado[]
  atletas: Atleta[]
}

export function GpsTable({ dados, atletas }: GpsTableProps) {
  const atletasPorId = new Map(atletas.map((a) => [a.id, a]))

  return (
    <DataTable
      rowKey={(row) => row.id}
      data={dados}
      columns={[
        { header: 'Atleta', cell: (row) => atletasPorId.get(row.atleta_id)?.nome_profissional ?? '—' },
        { header: 'Posição', cell: (row) => atletasPorId.get(row.atleta_id)?.posicao ?? '—' },
        { header: 'Minutagem', cell: (row) => row.minutagem_total ?? '—' },
        { header: 'Distância (km)', cell: (row) => row.distance_km?.toFixed(1) ?? '—' },
        { header: 'DAI', cell: (row) => row.dist_alta_intensidade_m?.toFixed(0) ?? '—' },
        { header: 'Sprints', cell: (row) => row.sprints ?? '—' },
        { header: 'Top speed', cell: (row) => row.top_speed_kmh?.toFixed(1) ?? '—' },
        { header: 'Player load', cell: (row) => row.player_load?.toFixed(1) ?? '—' },
      ]}
    />
  )
}
