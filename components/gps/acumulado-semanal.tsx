'use client'

import { useMemo, useState } from 'react'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { formatDate } from '@/lib/utils'
import { Satellite } from 'lucide-react'

interface GpsRow {
  atletaId: string
  semanaInicio: string
  distance_km: number | null
  sprints: number | null
  top_speed_kmh: number | null
  player_load: number | null
}

interface AtletaResumo {
  id: string
  nome: string
}

export function AcumuladoSemanal({ rows, atletas }: { rows: GpsRow[]; atletas: AtletaResumo[] }) {
  const semanas = useMemo(
    () => Array.from(new Set(rows.map((r) => r.semanaInicio))).sort((a, b) => (a < b ? 1 : -1)),
    [rows]
  )
  const [semana, setSemana] = useState('')

  const filtradas = semana ? rows.filter((r) => r.semanaInicio === semana) : rows

  const agregados = atletas
    .map((atleta) => {
      const doAtleta = filtradas.filter((r) => r.atletaId === atleta.id)
      if (doAtleta.length === 0) return null
      return {
        atletaId: atleta.id,
        nome: atleta.nome,
        semanas: new Set(doAtleta.map((r) => r.semanaInicio)).size,
        distanciaTotal: doAtleta.reduce((acc, r) => acc + (r.distance_km ?? 0), 0),
        sprintsTotal: doAtleta.reduce((acc, r) => acc + (r.sprints ?? 0), 0),
        topSpeedMax: Math.max(0, ...doAtleta.map((r) => r.top_speed_kmh ?? 0)),
        playerLoadTotal: doAtleta.reduce((acc, r) => acc + (r.player_load ?? 0), 0),
      }
    })
    .filter((row): row is NonNullable<typeof row> => row !== null)

  return (
    <div>
      <div className="mb-4">
        <Select value={semana || '_todas'} onValueChange={(v) => setSemana(v === '_todas' ? '' : v)}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="Semana" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="_todas">Todas as semanas</SelectItem>
            {semanas.map((s) => (
              <SelectItem key={s} value={s}>
                Semana de {formatDate(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {agregados.length === 0 ? (
        <EmptyState icon={Satellite} title="Nenhum dado de GPS no período" />
      ) : (
        <DataTable
          rowKey={(row) => row.atletaId}
          data={agregados}
          columns={[
            { header: 'Atleta', cell: (row) => row.nome },
            { header: 'Semanas', cell: (row) => row.semanas },
            { header: 'Distância total (km)', cell: (row) => row.distanciaTotal.toFixed(1) },
            { header: 'Sprints total', cell: (row) => row.sprintsTotal },
            { header: 'Top speed máx (km/h)', cell: (row) => row.topSpeedMax.toFixed(1) },
            { header: 'Player load total', cell: (row) => row.playerLoadTotal.toFixed(1) },
          ]}
        />
      )}
    </div>
  )
}
