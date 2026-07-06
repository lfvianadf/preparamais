'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User } from 'lucide-react'
import { salvarEstatisticasPartida } from '@/app/(app)/minutagem/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CachedImg } from '@/components/shared/cached-img'
import { cn } from '@/lib/utils'
import type { Database } from '@/types/database.types'

type Atleta = Database['public']['Tables']['atletas']['Row']
type Estatistica = Database['public']['Tables']['estatisticas_atleta_partida']['Row']

const ORDEM_POSICAO: Record<string, number> = {
  'Goleiro': 1,
  'Zagueiro': 2,
  'Lateral Direito': 3,
  'Lateral Esquerdo': 4,
  'Volante': 5,
  'Meio-Campo': 6,
  'Meia-Atacante': 7,
  'Ponta Direita': 8,
  'Ponta Esquerda': 9,
  'Centroavante': 10,
}

function ordenarPorPosicao(atletas: Atleta[]): Atleta[] {
  return [...atletas].sort((a, b) => {
    const pa = ORDEM_POSICAO[a.posicao] ?? 99
    const pb = ORDEM_POSICAO[b.posicao] ?? 99
    if (pa !== pb) return pa - pb
    return a.nome_profissional.localeCompare(b.nome_profissional)
  })
}

interface LinhaEstatistica {
  minutos_jogados: number
  titular: boolean
  gols: number
  assistencias: number
  cartoes_amarelos: number
  cartoes_vermelhos: number
}

export function EstatisticasPartidaForm({
  partidaId,
  atletas,
  estatisticasExistentes,
}: {
  partidaId: string
  atletas: Atleta[]
  estatisticasExistentes: Estatistica[]
}) {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const atletasOrdenados = ordenarPorPosicao(atletas)
  const inicial = new Map(estatisticasExistentes.map((e) => [e.atleta_id, e]))
  const [valores, setValores] = useState<Record<string, LinhaEstatistica>>(
    Object.fromEntries(
      atletas.map((a) => {
        const existente = inicial.get(a.id)
        return [a.id, {
          minutos_jogados: existente?.minutos_jogados ?? 0,
          titular: existente?.titular ?? false,
          gols: existente?.gols ?? 0,
          assistencias: existente?.assistencias ?? 0,
          cartoes_amarelos: existente?.cartoes_amarelos ?? 0,
          cartoes_vermelhos: existente?.cartoes_vermelhos ?? 0,
        }]
      })
    )
  )

  function update<K extends keyof LinhaEstatistica>(atletaId: string, campo: K, valor: LinhaEstatistica[K]) {
    setValores((prev) => ({ ...prev, [atletaId]: { ...prev[atletaId], [campo]: valor } }))
  }

  async function handleSalvar() {
    setError(null)
    setIsSaving(true)
    const rows = atletas
      .filter((a) => valores[a.id].minutos_jogados > 0)
      .map((a) => ({ partida_id: partidaId, atleta_id: a.id, ...valores[a.id] }))
    const result = await salvarEstatisticasPartida(partidaId, rows)
    setIsSaving(false)
    if (result?.error) { setError(result.error); return }
    router.refresh()
  }

  return (
    <div className="border-t border-brand-200 bg-brand-50 p-4">
      <div className="overflow-x-auto rounded-xl border border-brand-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-brand-200 bg-brand-50">
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-widest text-brand-500">Atleta</th>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-widest text-brand-500">⏱ Min</th>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-widest text-brand-500">📋 Titular</th>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-widest text-brand-500">⚽ Gols</th>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-widest text-brand-500">🎯 Assist.</th>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-widest text-brand-500">🟨 Amarelo</th>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-widest text-brand-500">🟥 Vermelho</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-100">
            {atletasOrdenados.map((atleta) => {
              const v = valores[atleta.id]
              return (
                <tr key={atleta.id} className="bg-white transition-colors hover:bg-brand-50">
                  {/* Atleta */}
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {atleta.foto_url ? (
                        <CachedImg
                          src={atleta.foto_url}
                          alt={atleta.nome_profissional}
                          className="h-8 w-8 shrink-0 rounded-full object-cover object-top border border-brand-200"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-400">
                          <User className="h-4 w-4" strokeWidth={1.5} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-brand-950">{atleta.nome_profissional}</p>
                        <p className="text-[11px] text-brand-500">{atleta.posicao}</p>
                      </div>
                    </div>
                  </td>

                  {/* Minutos */}
                  <td className="px-2 py-2 text-center">
                    <input
                      type="number" min={0} max={130}
                      value={v.minutos_jogados}
                      onChange={(e) => update(atleta.id, 'minutos_jogados', Number(e.target.value))}
                      className="w-14 rounded-md border border-brand-200 bg-brand-50 px-1 py-1 text-center text-sm font-medium text-brand-950 focus:border-brand-950 focus:bg-white focus:outline-none"
                    />
                  </td>

                  {/* Titular */}
                  <td className="px-2 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => update(atleta.id, 'titular', !v.titular)}
                      className={cn(
                        'inline-flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-bold transition-all',
                        v.titular
                          ? 'border-brand-950 bg-brand-950 text-white'
                          : 'border-brand-300 bg-white text-transparent hover:border-brand-500'
                      )}
                    >
                      ✓
                    </button>
                  </td>

                  {/* Gols */}
                  <td className="px-2 py-2 text-center">
                    <input
                      type="number" min={0}
                      value={v.gols}
                      onChange={(e) => update(atleta.id, 'gols', Number(e.target.value))}
                      className="w-12 rounded-md border border-brand-200 bg-brand-50 px-1 py-1 text-center text-sm font-medium text-brand-950 focus:border-brand-950 focus:bg-white focus:outline-none"
                    />
                  </td>

                  {/* Assistências */}
                  <td className="px-2 py-2 text-center">
                    <input
                      type="number" min={0}
                      value={v.assistencias}
                      onChange={(e) => update(atleta.id, 'assistencias', Number(e.target.value))}
                      className="w-12 rounded-md border border-brand-200 bg-brand-50 px-1 py-1 text-center text-sm font-medium text-brand-950 focus:border-brand-950 focus:bg-white focus:outline-none"
                    />
                  </td>

                  {/* Amarelo */}
                  <td className="px-2 py-2 text-center">
                    <input
                      type="number" min={0} max={2}
                      value={v.cartoes_amarelos}
                      onChange={(e) => update(atleta.id, 'cartoes_amarelos', Number(e.target.value))}
                      className="w-12 rounded-md border border-brand-200 bg-brand-50 px-1 py-1 text-center text-sm font-medium text-brand-950 focus:border-brand-950 focus:bg-white focus:outline-none"
                    />
                  </td>

                  {/* Vermelho */}
                  <td className="px-2 py-2 text-center">
                    <input
                      type="number" min={0} max={1}
                      value={v.cartoes_vermelhos}
                      onChange={(e) => update(atleta.id, 'cartoes_vermelhos', Number(e.target.value))}
                      className="w-12 rounded-md border border-brand-200 bg-brand-50 px-1 py-1 text-center text-sm font-medium text-brand-950 focus:border-brand-950 focus:bg-white focus:outline-none"
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}

      <Button onClick={handleSalvar} disabled={isSaving} className="mt-4">
        {isSaving ? 'Salvando...' : 'Salvar estatísticas'}
      </Button>
    </div>
  )
}
