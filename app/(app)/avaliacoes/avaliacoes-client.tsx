'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Plus, ClipboardCheck, User, ChevronLeft } from 'lucide-react'
import type { Database } from '@/types/database.types'
import { EmptyState } from '@/components/shared/empty-state'
import { CachedImg } from '@/components/shared/cached-img'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { AvaliacaoForm } from '@/components/avaliacoes/avaliacao-form'
import { AvaliacaoDetalhe } from '@/components/avaliacoes/avaliacao-detalhe'
import { formatDate } from '@/lib/utils'
import { compararPosicao } from '@/lib/posicoes'

type Avaliacao = Database['public']['Tables']['avaliacoes_fisicas']['Row']
type Atleta = Database['public']['Tables']['atletas']['Row']

export function AvaliacoesClient({
  avaliacoes,
  atletas,
}: {
  avaliacoes: Avaliacao[]
  atletas: Atleta[]
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [selecionada, setSelecionada] = useState<Avaliacao | null>(null)
  const [atletaId, setAtletaId] = useState<string | null>(null)

  const atletaPorId = new Map(atletas.map((a) => [a.id, a]))

  const avaliacoesPorAtleta = useMemo(() => {
    const mapa = new Map<string, Avaliacao[]>()
    for (const avaliacao of avaliacoes) {
      const lista = mapa.get(avaliacao.atleta_id) ?? []
      lista.push(avaliacao)
      mapa.set(avaliacao.atleta_id, lista)
    }
    return mapa
  }, [avaliacoes])

  const atletasComAvaliacao = useMemo(
    () =>
      atletas
        .filter((a) => (avaliacoesPorAtleta.get(a.id)?.length ?? 0) > 0)
        .sort((a, b) => compararPosicao(a.posicao, b.posicao) || a.nome_profissional.localeCompare(b.nome_profissional)),
    [atletas, avaliacoesPorAtleta]
  )

  const atletaSelecionado = atletaId ? atletaPorId.get(atletaId) : null

  const gruposDoAtleta = useMemo(() => {
    if (!atletaId) return []
    const lista = avaliacoesPorAtleta.get(atletaId) ?? []
    const porMes = new Map<string, { label: string; itens: Avaliacao[] }>()

    for (const avaliacao of lista) {
      const data = new Date(avaliacao.data_coleta)
      const chave = format(data, 'yyyy-MM')
      const label = format(data, "MMMM 'de' yyyy", { locale: ptBR })

      if (!porMes.has(chave)) {
        porMes.set(chave, { label: label.charAt(0).toUpperCase() + label.slice(1), itens: [] })
      }
      porMes.get(chave)!.itens.push(avaliacao)
    }

    return Array.from(porMes.entries())
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([, grupo]) => grupo)
  }, [atletaId, avaliacoesPorAtleta])

  return (
    <div>
      <div className="mb-6 flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-1.5 h-4 w-4" /> Nova avaliação
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova avaliação física</DialogTitle>
            </DialogHeader>
            <AvaliacaoForm
              atletas={atletas}
              onSuccess={() => {
                setOpen(false)
                router.refresh()
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {avaliacoes.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="Nenhuma avaliação registrada" />
      ) : !atletaSelecionado ? (
        <div className="grid grid-cols-4 gap-4">
          {atletasComAvaliacao.map((atleta) => (
            <button
              key={atleta.id}
              type="button"
              onClick={() => setAtletaId(atleta.id)}
              className="flex flex-col items-center gap-2 rounded-lg border border-brand-300 bg-white p-4 hover:bg-brand-50"
            >
              {atleta.foto_url ? (
                <CachedImg
                  src={atleta.foto_url}
                  alt={atleta.nome_profissional}
                  className="h-16 w-16 shrink-0 rounded-full object-cover object-top"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-brand-500">
                  <User className="h-7 w-7" strokeWidth={1.5} />
                </div>
              )}
              <div className="text-center">
                <p className="truncate text-sm font-medium text-brand-950">{atleta.nome_profissional}</p>
                <p className="text-xs text-brand-500">
                  {avaliacoesPorAtleta.get(atleta.id)?.length ?? 0} avaliação(ões)
                </p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div>
          <button
            type="button"
            onClick={() => setAtletaId(null)}
            className="mb-4 flex items-center gap-1.5 text-sm text-brand-500 hover:text-brand-950"
          >
            <ChevronLeft className="h-4 w-4" /> Voltar para atletas
          </button>

          <div className="mb-6 flex items-center gap-3">
            {atletaSelecionado.foto_url ? (
              <CachedImg
                src={atletaSelecionado.foto_url}
                alt={atletaSelecionado.nome_profissional}
                className="h-12 w-12 shrink-0 rounded-full object-cover object-top"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-500">
                <User className="h-5 w-5" strokeWidth={1.5} />
              </div>
            )}
            <div>
              <p className="text-sm font-semibold text-brand-950">{atletaSelecionado.nome_profissional}</p>
              <p className="text-xs text-brand-500">{atletaSelecionado.posicao}</p>
            </div>
          </div>

          <div className="space-y-8">
            {gruposDoAtleta.map((grupo) => (
              <div key={grupo.label}>
                <p className="mb-3 text-[11px] font-medium uppercase tracking-wide text-brand-500">
                  {grupo.label}
                </p>
                <div className="divide-y divide-brand-200 rounded-lg border border-brand-300 bg-white">
                  {grupo.itens.map((avaliacao) => (
                    <button
                      key={avaliacao.id}
                      type="button"
                      onClick={() => setSelecionada(avaliacao)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-brand-50"
                    >
                      <div>
                        <p className="text-sm font-medium text-brand-950">{formatDate(avaliacao.data_coleta)}</p>
                        <p className="text-xs text-brand-500">Avaliação {avaliacao.numero_avaliacao}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={!!selecionada} onOpenChange={(isOpen) => !isOpen && setSelecionada(null)}>
        <DialogContent className="max-h-[80vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selecionada &&
                `${atletaPorId.get(selecionada.atleta_id)?.nome_profissional ?? '—'} — ${formatDate(selecionada.data_coleta)}`}
            </DialogTitle>
          </DialogHeader>
          {selecionada && <AvaliacaoDetalhe avaliacao={selecionada} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}
