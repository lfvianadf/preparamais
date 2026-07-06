'use client'

import { useState } from 'react'
import { Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'
import { criarTorneio, toggleTorneio, deletarTorneio } from '@/app/(app)/configuracoes/actions'
import type { Database } from '@/types/database.types'

type Torneio = Database['public']['Tables']['torneios']['Row']

export function TorneiosConfig({ torneios }: { torneios: Torneio[] }) {
  const [nome, setNome] = useState('')
  const [temporada, setTemporada] = useState(new Date().getFullYear())
  const [erro, setErro] = useState<string | null>(null)
  const [salvando, setSalvando] = useState(false)

  async function adicionar() {
    if (!nome.trim()) { setErro('Informe o nome do torneio.'); return }
    setErro(null)
    setSalvando(true)
    const result = await criarTorneio({ nome: nome.trim(), temporada })
    setSalvando(false)
    if (result?.error) { setErro(typeof result.error === 'string' ? result.error : 'Erro ao salvar.'); return }
    setNome('')
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Formulário de adição */}
      <div className="rounded-lg border border-brand-300 bg-white p-5">
        <p className="mb-4 text-sm font-semibold text-brand-950">Adicionar torneio</p>
        <div className="flex gap-3 flex-wrap">
          <Input
            placeholder="Nome do torneio (ex: Campeonato Paulista)"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && adicionar()}
            className="flex-1 min-w-48"
          />
          <Input
            type="number"
            placeholder="Temporada"
            value={temporada}
            onChange={(e) => setTemporada(Number(e.target.value))}
            className="w-28"
          />
          <Button onClick={adicionar} disabled={salvando}>
            <Plus className="h-4 w-4 mr-1.5" />
            Adicionar
          </Button>
        </div>
        {erro && <p className="mt-2 text-xs text-red-600">{erro}</p>}
      </div>

      {/* Lista */}
      {torneios.length === 0 ? (
        <EmptyState icon={ToggleLeft} title="Nenhum torneio cadastrado" subtitle="Adicione os torneios da temporada para usar no lançamento de partidas." />
      ) : (
        <div className="rounded-lg border border-brand-300 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-brand-100 border-b border-brand-200">
                <th className="px-4 py-2.5 text-left text-[11px] font-medium uppercase tracking-widest text-brand-500">Nome</th>
                <th className="px-4 py-2.5 text-left text-[11px] font-medium uppercase tracking-widest text-brand-500">Temporada</th>
                <th className="px-4 py-2.5 text-left text-[11px] font-medium uppercase tracking-widest text-brand-500">Status</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {torneios.map((t) => (
                <tr key={t.id} className="border-b border-brand-200 last:border-0 hover:bg-brand-50">
                  <td className="px-4 py-3 font-medium text-brand-950">{t.nome}</td>
                  <td className="px-4 py-3 text-brand-500">{t.temporada}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTorneio(t.id, !t.ativo)}
                      className="flex items-center gap-1.5 text-xs font-medium"
                    >
                      {t.ativo
                        ? <><ToggleRight className="h-4 w-4 text-brand-950" /><span className="text-brand-950">Ativo</span></>
                        : <><ToggleLeft className="h-4 w-4 text-brand-500" /><span className="text-brand-500">Inativo</span></>
                      }
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => deletarTorneio(t.id)}
                      className="inline-flex items-center gap-1 rounded border border-brand-300 px-2 py-1 text-xs text-brand-500 hover:border-brand-950 hover:bg-brand-950 hover:text-white transition-colors"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remover
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
