'use client'

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatDate } from '@/lib/utils'

interface AcwrHistoricoRow {
  semana_inicio: string
  carga_semanal: number | null
  acwr: number | null
}

export function AcwrChart({ rows }: { rows: AcwrHistoricoRow[] }) {
  const data = rows.map((r) => ({
    semana: formatDate(r.semana_inicio),
    carga: r.carga_semanal ?? 0,
    acwr: r.acwr ?? 0,
  }))

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
        <XAxis dataKey="semana" tick={{ fontSize: 11, fill: '#737373' }} />
        <YAxis yAxisId="carga" tick={{ fontSize: 11, fill: '#737373' }} />
        <YAxis yAxisId="acwr" orientation="right" tick={{ fontSize: 11, fill: '#737373' }} />
        <Tooltip contentStyle={{ fontSize: 12, borderColor: '#D4D4D4' }} />
        <Line yAxisId="carga" type="monotone" dataKey="carga" name="Carga semanal" stroke="#0A0A0A" dot={{ r: 2 }} />
        <Line
          yAxisId="acwr"
          type="monotone"
          dataKey="acwr"
          name="ACWR"
          stroke="#737373"
          strokeDasharray="6 4"
          dot={{ r: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
