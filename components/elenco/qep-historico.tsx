'use client'

import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { cn, formatDate } from '@/lib/utils'
import { ClipboardList } from 'lucide-react'
import type { Database, TipoQep } from '@/types/database.types'

type QepRow = Database['public']['Tables']['qep_respostas']['Row']

export function QepHistorico({ rows }: { rows: QepRow[] }) {
  const [tipo, setTipo] = useState<TipoQep>('pre')

  const filtradas = rows
    .filter((r) => r.tipo === tipo)
    .sort((a, b) => (a.data < b.data ? 1 : -1))

  const chartData = [...filtradas]
    .sort((a, b) => (a.data < b.data ? -1 : 1))
    .map((r) => ({
      data: formatDate(r.data),
      wbs: r.soma_wbs ?? r.fadiga + r.qualidade_sono + r.dor_muscular_geral + r.nivel_estresse + r.humor,
    }))

  return (
    <div>
      <div className="mb-4 flex gap-1 rounded-md border border-brand-300 p-0.5 w-fit">
        <button
          type="button"
          onClick={() => setTipo('pre')}
          className={cn(
            'rounded px-2.5 py-1 text-xs font-medium',
            tipo === 'pre' ? 'bg-brand-950 text-white' : 'text-brand-500 hover:text-brand-950'
          )}
        >
          Pré-treino
        </button>
        <button
          type="button"
          onClick={() => setTipo('pos')}
          className={cn(
            'rounded px-2.5 py-1 text-xs font-medium',
            tipo === 'pos' ? 'bg-brand-950 text-white' : 'text-brand-500 hover:text-brand-950'
          )}
        >
          Pós-treino
        </button>
      </div>

      {filtradas.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Nenhuma resposta" subtitle={`Sem respostas de QEP ${tipo === 'pre' ? 'pré' : 'pós'}-treino.`} />
      ) : (
        <>
          <div className="mb-6">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
                <XAxis dataKey="data" tick={{ fontSize: 11, fill: '#737373' }} />
                <YAxis tick={{ fontSize: 11, fill: '#737373' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderColor: '#D4D4D4' }} />
                <Line type="monotone" dataKey="wbs" name="Soma WBS" stroke="#0A0A0A" dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <DataTable
            rowKey={(row) => row.id}
            data={filtradas}
            columns={[
              { header: 'Data', cell: (row) => formatDate(row.data) },
              { header: 'Fadiga', cell: (row) => row.fadiga },
              { header: 'Sono', cell: (row) => row.qualidade_sono },
              { header: 'Dor', cell: (row) => row.dor_muscular_geral },
              { header: 'Estresse', cell: (row) => row.nivel_estresse },
              { header: 'Humor', cell: (row) => row.humor },
              {
                header: 'WBS',
                cell: (row) =>
                  row.soma_wbs ?? row.fadiga + row.qualidade_sono + row.dor_muscular_geral + row.nivel_estresse + row.humor,
              },
              { header: 'Recuperação', cell: (row) => row.recuperacao ?? '—' },
              { header: 'Região dor', cell: (row) => row.regiao_dor ?? '—' },
            ]}
          />
        </>
      )}
    </div>
  )
}
