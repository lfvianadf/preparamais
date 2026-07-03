'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Users, ImageDown, GitCompareArrows } from 'lucide-react'
import type { Database } from '@/types/database.types'
import { AtletaCard } from '@/components/atletas/atleta-card'
import { AtletaForm } from '@/components/atletas/atleta-form'
import { EmptyState } from '@/components/shared/empty-state'
import { Input } from '@/components/ui/input'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { sincronizarFotosAtletas } from './actions'
import { compararPosicao } from '@/lib/posicoes'
import { cn } from '@/lib/utils'

type Atleta = Database['public']['Tables']['atletas']['Row']
type Estatistica = Database['public']['Tables']['estatisticas_partidas']['Row']

export function ElencoClient({
  atletas,
  estatisticas,
}: {
  atletas: Atleta[]
  estatisticas: Estatistica[]
}) {
  const estatisticaPorAtleta = new Map(estatisticas.map((e) => [e.atleta_id, e]))
  const router = useRouter()
  const [busca, setBusca] = useState('')
  const [posicao, setPosicao] = useState('')
  const [categoria, setCategoria] = useState('')
  const [open, setOpen] = useState(false)
  const [sincronizando, setSincronizando] = useState(false)
  const [resultadoSincronizacao, setResultadoSincronizacao] = useState<string | null>(null)

  async function handleSincronizarFotos() {
    setSincronizando(true)
    setResultadoSincronizacao(null)
    const result = await sincronizarFotosAtletas()
    setSincronizando(false)
    if (result?.error) {
      setResultadoSincronizacao(result.error)
      return
    }
    const atualizados = result.atualizados ?? 0
    const naoEncontrados = result.naoEncontrados ?? []
    setResultadoSincronizacao(
      naoEncontrados.length === 0
        ? `${atualizados} foto(s) atualizada(s).`
        : `${atualizados} foto(s) atualizada(s). Sem foto encontrada: ${naoEncontrados.join(', ')}.`
    )
    router.refresh()
  }

  const posicoes = useMemo(
    () =>
      Array.from(new Set(atletas.map((a) => a.posicao))).sort(compararPosicao),
    [atletas]
  )
  const categorias = useMemo(
    () => Array.from(new Set(atletas.map((a) => a.categoria))).sort(),
    [atletas]
  )

  const filtrados = atletas
    .filter((a) => {
      const buscaOk = a.nome_profissional.toLowerCase().includes(busca.toLowerCase())
      const posicaoOk = !posicao || a.posicao === posicao
      const categoriaOk = !categoria || a.categoria === categoria
      return buscaOk && posicaoOk && categoriaOk
    })
    .sort((a, b) => compararPosicao(a.posicao, b.posicao) || a.nome_profissional.localeCompare(b.nome_profissional))

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3">
          <Input
            placeholder="Buscar por nome..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="max-w-xs"
          />
          <select
            value={posicao}
            onChange={(e) => setPosicao(e.target.value)}
            className="rounded-md border border-brand-300 bg-brand-100 px-3 py-2 text-sm"
          >
            <option value="">Todas as posições</option>
            {posicoes.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="rounded-md border border-brand-300 bg-brand-100 px-3 py-2 text-sm"
          >
            <option value="">Todas as categorias</option>
            {categorias.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/elenco/comparar" className={cn(buttonVariants({ variant: 'secondary' }))}>
            <GitCompareArrows className="mr-1.5 h-4 w-4" /> Comparar atletas
          </Link>

          <Button variant="secondary" onClick={handleSincronizarFotos} disabled={sincronizando}>
            <ImageDown className="mr-1.5 h-4 w-4" />
            {sincronizando ? 'Sincronizando...' : 'Sincronizar fotos'}
          </Button>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-1.5 h-4 w-4" /> Adicionar atleta
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar atleta</DialogTitle>
              </DialogHeader>
              <AtletaForm
                onSuccess={() => {
                  setOpen(false)
                  router.refresh()
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {resultadoSincronizacao && (
        <p className="mb-4 text-xs text-brand-500">{resultadoSincronizacao}</p>
      )}

      {filtrados.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum atleta encontrado"
          subtitle="Ajuste os filtros ou adicione um novo atleta ao elenco."
        />
      ) : (
        <div className="grid grid-cols-4 gap-4">
          {filtrados.map((atleta) => (
            <AtletaCard
              key={atleta.id}
              atleta={atleta}
              estatistica={estatisticaPorAtleta.get(atleta.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
