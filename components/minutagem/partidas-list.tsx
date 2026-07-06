'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trophy, ChevronDown, ChevronRight, Pencil, Trash2, X } from 'lucide-react'
import type { Database } from '@/types/database.types'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { PartidaForm } from '@/components/minutagem/partida-form'
import { EstatisticasPartidaForm } from '@/components/minutagem/estatisticas-partida-form'
import { deletarPartida } from '@/app/(app)/minutagem/actions'
import { formatDate, cn } from '@/lib/utils'

type Partida = Database['public']['Tables']['partidas']['Row']
type Estatistica = Database['public']['Tables']['estatisticas_atleta_partida']['Row']
type Atleta = Database['public']['Tables']['atletas']['Row']
interface Torneio { id: string; nome: string; temporada: number }

export function PartidasList({
  partidas,
  estatisticas,
  atletas,
  torneios,
}: {
  partidas: Partida[]
  estatisticas: Estatistica[]
  atletas: Atleta[]
  torneios: Torneio[]
}) {
  const router = useRouter()
  const [openCriar, setOpenCriar] = useState(false)
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [expandida, setExpandida] = useState<string | null>(null)
  const [confirmandoDelete, setConfirmandoDelete] = useState<string | null>(null)

  // Filtros
  const [busca, setBusca] = useState('')
  const [filtroCampeonato, setFiltroCampeonato] = useState('__todos__')

  const campeonatos = useMemo(() => {
    const nomes = new Set(partidas.map((p) => p.campeonato).filter(Boolean) as string[])
    return Array.from(nomes).sort()
  }, [partidas])

  const partidasFiltradas = useMemo(() => {
    return partidas.filter((p) => {
      const matchBusca = !busca || p.adversario.toLowerCase().includes(busca.toLowerCase())
      const matchCamp = filtroCampeonato === '__todos__' || p.campeonato === filtroCampeonato
      return matchBusca && matchCamp
    })
  }, [partidas, busca, filtroCampeonato])

  async function handleDelete(id: string) {
    await deletarPartida(id)
    setConfirmandoDelete(null)
    router.refresh()
  }

  return (
    <div className="rounded-lg border border-brand-300 bg-white">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between border-b border-brand-200 px-4 py-3">
        <p className="text-sm font-medium text-brand-950">Partidas</p>
        <Dialog open={openCriar} onOpenChange={setOpenCriar}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-1.5 h-4 w-4" /> Registrar partida
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar partida</DialogTitle>
            </DialogHeader>
            <PartidaForm
              torneios={torneios}
              onSuccess={() => { setOpenCriar(false); router.refresh() }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros */}
      {partidas.length > 0 && (
        <div className="flex items-center gap-2 border-b border-brand-200 px-4 py-2.5">
          <Input
            placeholder="🔍 Adversário..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="h-8 w-40 text-sm"
          />
          {campeonatos.length > 0 && (
            <Select value={filtroCampeonato} onValueChange={setFiltroCampeonato}>
              <SelectTrigger className="h-8 w-40 text-sm">
                <SelectValue placeholder="🏆 Campeonato" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__todos__">Todos</SelectItem>
                {campeonatos.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {(busca || filtroCampeonato !== '__todos__') && (
            <button
              type="button"
              onClick={() => { setBusca(''); setFiltroCampeonato('__todos__') }}
              className="flex items-center gap-1 text-xs text-brand-500 hover:text-brand-950"
            >
              <X className="h-3 w-3" /> Limpar
            </button>
          )}
        </div>
      )}

      {/* Lista */}
      {partidas.length === 0 ? (
        <EmptyState icon={Trophy} title="Nenhuma partida registrada" />
      ) : partidasFiltradas.length === 0 ? (
        <div className="px-4 py-8 text-center text-sm text-brand-500">Nenhuma partida encontrada para este filtro.</div>
      ) : (
        <div className="divide-y divide-brand-200">
          {partidasFiltradas.map((partida) => {
            const aberta = expandida === partida.id
            const editandoEsta = editandoId === partida.id
            const confirmando = confirmandoDelete === partida.id

            return (
              <div key={partida.id}>
                {/* Linha da partida */}
                <div className="flex w-full items-center gap-2 px-4 py-3 hover:bg-brand-50">
                  <button
                    type="button"
                    onClick={() => setExpandida(aberta ? null : partida.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    {aberta ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-brand-500" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-brand-500" />
                    )}
                    <span className="w-24 shrink-0 text-sm text-brand-500">{formatDate(partida.data)}</span>
                    <span className="flex-1 text-sm font-medium text-brand-950">
                      vs {partida.adversario}
                      {partida.campeonato && (
                        <span className="ml-2 text-[11px] font-normal text-brand-500">🏆 {partida.campeonato}</span>
                      )}
                    </span>
                    <span className="shrink-0 text-sm font-medium text-brand-700">
                      {partida.gols_marcados} × {partida.gols_sofridos}
                      <span className={cn('ml-1.5 text-xs',
                        partida.resultado === 'Vitória' && 'font-bold text-brand-950',
                        partida.resultado === 'Derrota' && 'text-brand-500',
                      )}>
                        {partida.resultado === 'Vitória' ? '✓' : partida.resultado === 'Empate' ? '—' : '✗'} {partida.resultado}
                      </span>
                    </span>
                  </button>

                  {/* Ações */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditandoId(editandoEsta ? null : partida.id)}
                      className="rounded p-1.5 text-brand-500 hover:bg-brand-100 hover:text-brand-950 transition-colors"
                      title="Editar partida"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {confirmando ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(partida.id)}
                          className="rounded px-2 py-1 text-xs font-medium bg-brand-950 text-white hover:bg-brand-800 transition-colors"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmandoDelete(null)}
                          className="rounded p-1.5 text-brand-500 hover:bg-brand-100 transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmandoDelete(partida.id)}
                        className="rounded p-1.5 text-brand-500 hover:bg-brand-100 hover:text-brand-950 transition-colors"
                        title="Excluir partida"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Form de edição inline */}
                {editandoEsta && (
                  <div className="border-t border-brand-200 bg-brand-50 px-6 py-4">
                    <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-brand-500">Editar partida</p>
                    <PartidaForm
                      torneios={torneios}
                      partidaExistente={partida}
                      onSuccess={() => { setEditandoId(null); router.refresh() }}
                    />
                  </div>
                )}

                {/* Estatísticas expandidas */}
                {aberta && !editandoEsta && (
                  <EstatisticasPartidaForm
                    partidaId={partida.id}
                    atletas={atletas}
                    estatisticasExistentes={estatisticas.filter((e) => e.partida_id === partida.id)}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
