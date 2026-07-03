'use client'

import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts'
import type { Database } from '@/types/database.types'
import { computeRadarData, type ElencoStats } from '@/lib/radar-avaliacao'

type Avaliacao = Database['public']['Tables']['avaliacoes_fisicas']['Row']

const CORES = ['#0A0A0A', '#737373']
const DASHES = [undefined, '6 4']

export function RadarComparativo({ avaliacoes, stats }: { avaliacoes: Avaliacao[]; stats: ElencoStats }) {
  const series = avaliacoes.map((a) => ({
    nome: `Avaliação ${a.numero_avaliacao}`,
    dados: computeRadarData(a, stats),
  }))

  const data = series[0]?.dados.map((d, i) => {
    const linha: Record<string, unknown> = { dimensao: d.dimensao }
    series.forEach((s) => {
      linha[s.nome] = s.dados[i].valor
    })
    return linha
  })

  if (!data) return null

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data}>
        <PolarGrid stroke="#D4D4D4" />
        <PolarAngleAxis dataKey="dimensao" tick={{ fontSize: 11, fill: '#737373' }} />
        <Tooltip contentStyle={{ fontSize: 12, borderColor: '#D4D4D4' }} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 11 }} />}
        {series.map((s, i) => (
          <Radar
            key={s.nome}
            name={s.nome}
            dataKey={s.nome}
            stroke={CORES[i % CORES.length]}
            strokeDasharray={DASHES[i % DASHES.length]}
            fill={CORES[i % CORES.length]}
            fillOpacity={0.08}
          />
        ))}
      </RadarChart>
    </ResponsiveContainer>
  )
}
