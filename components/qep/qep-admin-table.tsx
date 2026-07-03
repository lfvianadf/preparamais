'use client'

import { useMemo, useState } from 'react'
import { User, ClipboardList } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { compararPosicao } from '@/lib/posicoes'
import { corClasseQep } from '@/lib/qep-cores'
import { CopiarLinkButton } from '@/components/qep/copiar-link-button'
import type { Database, TipoQep } from '@/types/database.types'

type Atleta = Pick<Database['public']['Tables']['atletas']['Row'], 'id' | 'nome_profissional' | 'posicao' | 'foto_url'>
type Resposta = Database['public']['Tables']['qep_respostas']['Row']

const FILTRO_PREENCHIMENTO = [
  { value: '_todos', label: 'Todos' },
  { value: 'preenchidos', label: 'Preenchidos' },
  { value: 'pendentes', label: 'Pendentes' },
] as const

export function QepAdminTable({ atletas, respostas }: { atletas: Atleta[]; respostas: Resposta[] }) {
  const [tipo, setTipo] = useState<TipoQep>('pre')
  const [busca, setBusca] = useState('')
  const [posicao, setPosicao] = useState('')
  const [preenchimento, setPreenchimento] = useState<string>('_todos')

  const posicoes = useMemo(
    () => Array.from(new Set(atletas.map((a) => a.posicao))).sort(compararPosicao),
    [atletas]
  )

  const respostaPorAtleta = useMemo(() => {
    const mapa = new Map<string, Resposta>()
    for (const r of respostas) {
      if (r.tipo === tipo) mapa.set(r.atleta_id, r)
    }
    return mapa
  }, [respostas, tipo])

  const linhas = useMemo(() => {
    return atletas
      .filter((a) => a.nome_profissional.toLowerCase().includes(busca.toLowerCase()))
      .filter((a) => !posicao || a.posicao === posicao)
      .filter((a) => {
        if (preenchimento === '_todos') return true
        const respondeu = respostaPorAtleta.has(a.id)
        return preenchimento === 'preenchidos' ? respondeu : !respondeu
      })
      .sort((a, b) => compararPosicao(a.posicao, b.posicao) || a.nome_profissional.localeCompare(b.nome_profissional))
      .map((a) => ({ atleta: a, resposta: respostaPorAtleta.get(a.id) ?? null }))
  }, [atletas, busca, posicao, preenchimento, respostaPorAtleta])

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-md border border-brand-300 p-0.5 w-fit">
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

        <Input
          placeholder="Buscar por nome..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="max-w-xs"
        />

        <Select value={posicao || '_todas'} onValueChange={(v) => setPosicao(v === '_todas' ? '' : v)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Posição" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="_todas">Todas as posições</SelectItem>
            {posicoes.map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={preenchimento} onValueChange={setPreenchimento}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FILTRO_PREENCHIMENTO.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {linhas.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Nenhum atleta encontrado" subtitle="Ajuste os filtros." />
      ) : (
        <DataTable
          rowKey={(row) => row.atleta.id}
          data={linhas}
          columns={[
            {
              header: 'Atleta',
              cell: (row) => (
                <div className="flex items-center gap-2.5">
                  {row.atleta.foto_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={row.atleta.foto_url}
                      alt={row.atleta.nome_profissional}
                      className="h-8 w-8 shrink-0 rounded-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-500">
                      <User className="h-4 w-4" strokeWidth={1.5} />
                    </div>
                  )}
                  <span className="font-medium text-brand-950">{row.atleta.nome_profissional}</span>
                </div>
              ),
            },
            {
              header: 'Fadiga',
              cell: (row) =>
                row.resposta ? (
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', corClasseQep(row.resposta.fadiga, 'negativa'))}>
                    {row.resposta.fadiga}
                  </span>
                ) : (
                  <span className="text-xs text-brand-400">Aguardando</span>
                ),
            },
            {
              header: 'Sono',
              cell: (row) =>
                row.resposta ? (
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', corClasseQep(row.resposta.qualidade_sono, 'positiva'))}>
                    {row.resposta.qualidade_sono}
                  </span>
                ) : (
                  '—'
                ),
            },
            {
              header: 'Dor muscular',
              cell: (row) =>
                row.resposta ? (
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', corClasseQep(row.resposta.dor_muscular_geral, 'negativa'))}>
                    {row.resposta.dor_muscular_geral}
                  </span>
                ) : (
                  '—'
                ),
            },
            {
              header: 'Estresse',
              cell: (row) =>
                row.resposta ? (
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', corClasseQep(row.resposta.nivel_estresse, 'negativa'))}>
                    {row.resposta.nivel_estresse}
                  </span>
                ) : (
                  '—'
                ),
            },
            {
              header: 'Humor',
              cell: (row) =>
                row.resposta ? (
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', corClasseQep(row.resposta.humor, 'positiva'))}>
                    {row.resposta.humor}
                  </span>
                ) : (
                  '—'
                ),
            },
            {
              header: 'Recuperação',
              cell: (row) =>
                row.resposta?.recuperacao != null ? (
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', corClasseQep(row.resposta.recuperacao, 'positiva'))}>
                    {row.resposta.recuperacao}
                  </span>
                ) : (
                  '—'
                ),
            },
            {
              header: 'Link',
              cell: (row) => (
                <div className="flex gap-1.5">
                  <CopiarLinkButton path={`/responder/pre-treino/${row.atleta.id}`} label="Pré" />
                  <CopiarLinkButton path={`/responder/pos-treino/${row.atleta.id}`} label="Pós" />
                </div>
              ),
            },
          ]}
        />
      )}
    </div>
  )
}
