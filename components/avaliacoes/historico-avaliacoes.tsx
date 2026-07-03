'use client'

import { useMemo, useState } from 'react'
import type { Database } from '@/types/database.types'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { EmptyState } from '@/components/shared/empty-state'
import { AvaliacaoDetalhe } from '@/components/avaliacoes/avaliacao-detalhe'
import { AvaliacaoComparativo } from '@/components/avaliacoes/avaliacao-comparativo'
import { RadarComparativo } from '@/components/avaliacoes/radar-comparativo'
import { computeElencoStats } from '@/lib/radar-avaliacao'
import { formatDate, cn } from '@/lib/utils'
import { History } from 'lucide-react'

type Avaliacao = Database['public']['Tables']['avaliacoes_fisicas']['Row']
type Atleta = Database['public']['Tables']['atletas']['Row']

const MAX_SELECAO = 2

export function HistoricoAvaliacoes({ avaliacoes, atletas }: { avaliacoes: Avaliacao[]; atletas: Atleta[] }) {
  const [atletaId, setAtletaId] = useState(atletas[0]?.id ?? '')
  const [selecionadas, setSelecionadas] = useState<string[]>([])

  const stats = useMemo(() => computeElencoStats(avaliacoes), [avaliacoes])

  const avaliacoesAtleta = avaliacoes
    .filter((a) => a.atleta_id === atletaId)
    .sort((a, b) => (a.data_coleta < b.data_coleta ? 1 : -1))

  function toggleSelecao(id: string) {
    setSelecionadas((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id)
      if (prev.length >= MAX_SELECAO) return [prev[1], id]
      return [...prev, id]
    })
  }

  const avaliacoesSelecionadas = avaliacoesAtleta.filter((a) => selecionadas.includes(a.id))

  return (
    <div className="rounded-lg border border-brand-300 bg-white">
      <div className="border-b border-brand-200 px-4 py-3">
        <p className="text-sm font-medium text-brand-950">Histórico de avaliações</p>
        <p className="text-xs text-brand-500">Selecione até 2 avaliações do mesmo atleta para comparar</p>
      </div>

      <div className="p-4">
        <Select
          value={atletaId}
          onValueChange={(v) => {
            setAtletaId(v)
            setSelecionadas([])
          }}
        >
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Selecione um atleta" />
          </SelectTrigger>
          <SelectContent>
            {atletas.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.nome_profissional}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {avaliacoesAtleta.length === 0 ? (
          <div className="mt-4">
            <EmptyState icon={History} title="Nenhuma avaliação para este atleta" />
          </div>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              {avaliacoesAtleta.map((a) => {
                const ativo = selecionadas.includes(a.id)
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleSelecao(a.id)}
                    className={cn(
                      'rounded-md border px-3 py-1.5 text-xs font-medium',
                      ativo ? 'border-brand-950 bg-brand-950 text-white' : 'border-brand-300 bg-white text-brand-950 hover:bg-brand-100'
                    )}
                  >
                    Avaliação {a.numero_avaliacao} — {formatDate(a.data_coleta)}
                  </button>
                )
              })}
            </div>

            {avaliacoesSelecionadas.length === 0 && (
              <p className="mt-4 text-xs text-brand-500">Selecione uma ou duas avaliações para ver os detalhes.</p>
            )}

            {avaliacoesSelecionadas.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-brand-500">
                  Perfil físico (radar)
                </p>
                <RadarComparativo avaliacoes={avaliacoesSelecionadas} stats={stats} />
              </div>
            )}

            {avaliacoesSelecionadas.length === 1 && (
              <div className="mt-6">
                <AvaliacaoDetalhe avaliacao={avaliacoesSelecionadas[0]} />
              </div>
            )}

            {avaliacoesSelecionadas.length === 2 && (
              <div className="mt-6">
                <AvaliacaoComparativo a={avaliacoesSelecionadas[0]} b={avaliacoesSelecionadas[1]} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
