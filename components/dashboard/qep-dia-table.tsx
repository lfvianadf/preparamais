'use client'

import { useState } from 'react'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { cn } from '@/lib/utils'
import { ClipboardList } from 'lucide-react'
import type { TipoQep } from '@/types/database.types'

interface QepDiaRow {
  atleta_id: string
  nome: string
  posicao: string
  fadiga: number
  qualidade_sono: number
  dor_muscular_geral: number
  nivel_estresse: number
  humor: number
  recuperacao: number | null
  somaWbs: number
  tipo: TipoQep
}

export function QepDiaTable({ rows }: { rows: QepDiaRow[] }) {
  const [tipo, setTipo] = useState<TipoQep>('pre')

  const filtradas = rows.filter((r) => r.tipo === tipo).sort((a, b) => a.somaWbs - b.somaWbs)

  return (
    <div>
      <div className="flex items-center gap-2 border-b border-brand-200 px-4 py-3">
        <p className="flex-1 text-sm font-medium text-brand-950">QEP do dia</p>
        <div className="flex gap-1 rounded-md border border-brand-300 p-0.5">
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
      </div>

      {filtradas.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Nenhuma resposta"
          subtitle={`Os atletas ainda não responderam o QEP ${tipo === 'pre' ? 'pré' : 'pós'}-treino hoje.`}
        />
      ) : (
        <DataTable
          rowKey={(row) => row.atleta_id}
          data={filtradas}
          columns={[
            {
              header: 'Atleta',
              cell: (row) => (
                <span className={cn(row.somaWbs <= 15 && 'font-bold')}>{row.nome}</span>
              ),
            },
            { header: 'Posição', cell: (row) => row.posicao },
            { header: 'Fadiga', cell: (row) => row.fadiga },
            { header: 'Sono', cell: (row) => row.qualidade_sono },
            { header: 'Dor', cell: (row) => row.dor_muscular_geral },
            { header: 'Estresse', cell: (row) => row.nivel_estresse },
            { header: 'Humor', cell: (row) => row.humor },
            { header: 'WBS', cell: (row) => row.somaWbs },
            { header: 'Recuperação', cell: (row) => row.recuperacao ?? '—' },
          ]}
        />
      )}
    </div>
  )
}
