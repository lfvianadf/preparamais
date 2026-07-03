'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trophy, ChevronDown, ChevronRight } from 'lucide-react'
import type { Database } from '@/types/database.types'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { PartidaForm } from '@/components/minutagem/partida-form'
import { EstatisticasPartidaForm } from '@/components/minutagem/estatisticas-partida-form'
import { formatDate, cn } from '@/lib/utils'

type Partida = Database['public']['Tables']['partidas']['Row']
type Estatistica = Database['public']['Tables']['estatisticas_atleta_partida']['Row']
type Atleta = Database['public']['Tables']['atletas']['Row']

export function PartidasList({
  partidas,
  estatisticas,
  atletas,
}: {
  partidas: Partida[]
  estatisticas: Estatistica[]
  atletas: Atleta[]
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [expandida, setExpandida] = useState<string | null>(null)

  return (
    <div className="rounded-lg border border-brand-300 bg-white">
      <div className="flex items-center justify-between border-b border-brand-200 px-4 py-3">
        <p className="text-sm font-medium text-brand-950">Partidas</p>
        <Dialog open={open} onOpenChange={setOpen}>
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
              onSuccess={() => {
                setOpen(false)
                router.refresh()
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {partidas.length === 0 ? (
        <EmptyState icon={Trophy} title="Nenhuma partida registrada" />
      ) : (
        <div className="divide-y divide-brand-200">
          {partidas.map((partida) => {
            const aberta = expandida === partida.id
            return (
              <div key={partida.id}>
                <button
                  type="button"
                  onClick={() => setExpandida(aberta ? null : partida.id)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-brand-50"
                >
                  {aberta ? (
                    <ChevronDown className="h-4 w-4 text-brand-500" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-brand-500" />
                  )}
                  <span className="w-24 text-sm text-brand-500">{formatDate(partida.data)}</span>
                  <span className="flex-1 text-sm font-medium text-brand-950">
                    vs {partida.adversario} ({partida.local})
                  </span>
                  <span className={cn('text-sm font-medium', partida.resultado === 'Vitória' && 'font-bold')}>
                    {partida.gols_marcados} x {partida.gols_sofridos} — {partida.resultado}
                  </span>
                </button>

                {aberta && (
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
