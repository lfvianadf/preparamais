'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Satellite, ClipboardCheck } from 'lucide-react'
import type { Database } from '@/types/database.types'
import { salvarCargas } from '@/app/(app)/carga/actions'
import { Button } from '@/components/ui/button'
import { CachedImg } from '@/components/shared/cached-img'
import { cn } from '@/lib/utils'

type Atleta = Database['public']['Tables']['atletas']['Row']
type Carga = Database['public']['Tables']['cargas_diarias']['Row']

interface GpsResumo { atleta_id: string; minutagem_efetiva: number | null }
interface QepPos { atleta_id: string; recuperacao: number | null }

interface CargaFormProps {
  sessaoId: string
  atletas: Atleta[]
  cargasExistentes: Carga[]
  gpsData: GpsResumo[]
  qepPos: QepPos[]
}

const ORDEM_POSICAO: Record<string, number> = {
  'Goleiro': 1, 'Zagueiro': 2, 'Lateral Direito': 3, 'Lateral Esquerdo': 4,
  'Volante': 5, 'Meio-Campo': 6, 'Meia-Atacante': 7,
  'Ponta Direita': 8, 'Ponta Esquerda': 9, 'Centroavante': 10,
}

export function CargaForm({ sessaoId, atletas, cargasExistentes, gpsData, qepPos }: CargaFormProps) {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const gpsMap = new Map(gpsData.map((g) => [g.atleta_id, g.minutagem_efetiva]))
  const qepMap = new Map(qepPos.map((q) => [q.atleta_id, q.recuperacao]))
  const cargaMap = new Map(cargasExistentes.map((c) => [c.atleta_id, c]))

  const [tempos, setTempos] = useState<Record<string, number>>(
    Object.fromEntries(
      atletas.map((a) => {
        const existente = cargaMap.get(a.id)?.tempo_min
        const gps = gpsMap.get(a.id)
        return [a.id, existente ?? gps ?? 0]
      })
    )
  )

  const atletasOrdenados = [...atletas].sort((a, b) => {
    const pa = ORDEM_POSICAO[a.posicao] ?? 99
    const pb = ORDEM_POSICAO[b.posicao] ?? 99
    return pa !== pb ? pa - pb : a.nome_profissional.localeCompare(b.nome_profissional)
  })

  async function handleSalvar() {
    setError(null)

    const rows = atletas
      .filter((a) => tempos[a.id] > 0)
      .map((a) => {
        const pse = qepMap.get(a.id)
        return { atleta_id: a.id, sessao_id: sessaoId, tempo_min: tempos[a.id], pse: pse ?? 0 }
      })

    const semPse = rows.filter((r) => r.pse < 1)
    if (semPse.length > 0) {
      const nomes = semPse.map((r) => atletas.find((a) => a.id === r.atleta_id)?.nome_profissional).join(', ')
      setError(`PSE pendente para: ${nomes}. Aguarde o preenchimento do QEP pós-treino.`)
      return
    }

    setIsSaving(true)
    const result = await salvarCargas(rows)
    setIsSaving(false)
    if (result?.error) { setError(result.error); return }
    router.refresh()
  }

  const totalComTempo = atletas.filter((a) => tempos[a.id] > 0).length
  const totalComPse = atletas.filter((a) => qepMap.has(a.id) && (qepMap.get(a.id) ?? 0) > 0).length

  return (
    <div className="flex flex-col gap-4">
      {/* Resumo */}
      <div className="flex gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2">
          <Satellite className="h-3.5 w-3.5 text-brand-500" />
          <span className="text-xs text-brand-600">
            <span className="font-semibold text-brand-950">{gpsData.filter(g => g.minutagem_efetiva).length}</span>/{atletas.length} com GPS
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2">
          <ClipboardCheck className="h-3.5 w-3.5 text-brand-500" />
          <span className="text-xs text-brand-600">
            <span className="font-semibold text-brand-950">{totalComPse}</span>/{atletas.length} responderam QEP
          </span>
        </div>
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto rounded-xl border border-brand-300 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-brand-200 bg-brand-50">
              <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-widest text-brand-500">Atleta</th>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-widest text-brand-500">⏱ Tempo (min)</th>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-widest text-brand-500">📊 PSE</th>
              <th className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-widest text-brand-500">⚡ Carga</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-100">
            {atletasOrdenados.map((atleta) => {
              const tempo = tempos[atleta.id]
              const pse = qepMap.get(atleta.id) ?? null
              const temGps = gpsMap.has(atleta.id) && gpsMap.get(atleta.id) != null
              const carga = tempo > 0 && pse ? tempo * pse : null

              return (
                <tr key={atleta.id} className="bg-white hover:bg-brand-50 transition-colors">
                  {/* Atleta */}
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      {atleta.foto_url ? (
                        <CachedImg src={atleta.foto_url} alt={atleta.nome_profissional} className="h-8 w-8 shrink-0 rounded-full object-cover object-top border border-brand-200" />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-400">
                          <User className="h-4 w-4" strokeWidth={1.5} />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-brand-950">{atleta.nome_profissional}</p>
                        <p className="text-[11px] text-brand-500">{atleta.posicao}</p>
                      </div>
                    </div>
                  </td>

                  {/* Tempo — editável, pre-fill do GPS */}
                  <td className="px-3 py-2.5 text-center">
                    <div className="flex flex-col items-center gap-0.5">
                      <input
                        type="number"
                        min={0}
                        max={300}
                        value={tempo}
                        onChange={(e) => setTempos((prev) => ({ ...prev, [atleta.id]: Number(e.target.value) }))}
                        className="w-16 rounded-md border border-brand-200 bg-brand-50 px-1 py-1 text-center text-sm font-medium text-brand-950 focus:border-brand-950 focus:bg-white focus:outline-none"
                      />
                      {temGps && (
                        <span className="text-[10px] text-brand-400 flex items-center gap-0.5">
                          <Satellite className="h-2.5 w-2.5" /> GPS
                        </span>
                      )}
                    </div>
                  </td>

                  {/* PSE — readonly, vem do QEP */}
                  <td className="px-3 py-2.5 text-center">
                    {pse != null && pse > 0 ? (
                      <div className="flex flex-col items-center gap-0.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-950 text-sm font-bold text-white">
                          {pse}
                        </span>
                        <span className="text-[10px] text-brand-400 flex items-center gap-0.5">
                          <ClipboardCheck className="h-2.5 w-2.5" /> QEP
                        </span>
                      </div>
                    ) : (
                      <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-400">
                        Pendente
                      </span>
                    )}
                  </td>

                  {/* Carga calculada */}
                  <td className="px-3 py-2.5 text-center">
                    {carga != null ? (
                      <span className="text-base font-bold tabular-nums text-brand-950">{carga}</span>
                    ) : (
                      <span className="text-brand-300">—</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}

      <Button onClick={handleSalvar} disabled={isSaving} className="w-fit">
        {isSaving ? 'Salvando...' : 'Salvar carga'}
      </Button>
    </div>
  )
}
