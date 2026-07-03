'use client'

import { useState } from 'react'
import Link from 'next/link'
import { User, X, ArrowUp } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { EmptyState } from '@/components/shared/empty-state'
import { cn } from '@/lib/utils'
import {
  CATEGORIAS_COMPARATIVO,
  METRICAS_COMPARATIVO,
  type CategoriaComparativoAtleta,
} from '@/lib/comparativo-atletas-metricas'
import type { SnapshotAtleta } from '@/lib/comparativo-snapshot'

interface AtletaResumo {
  id: string
  nome_profissional: string
  posicao: string
  categoria: string
  foto_url: string | null
}

const MAX_SLOTS = 4

export function ComparativoAtletas({
  atletas,
  snapshots,
  atletaIdsIniciais = [],
}: {
  atletas: AtletaResumo[]
  snapshots: SnapshotAtleta[]
  atletaIdsIniciais?: string[]
}) {
  const [categoria, setCategoria] = useState<CategoriaComparativoAtleta>('carga')
  const [slots, setSlots] = useState<(string | null)[]>(() => {
    const iniciais = atletaIdsIniciais.slice(0, MAX_SLOTS)
    return Array.from({ length: MAX_SLOTS }, (_, i) => iniciais[i] ?? null)
  })

  const atletaPorId = new Map(atletas.map((a) => [a.id, a]))
  const snapshotPorId = new Map(snapshots.map((s) => [s.atletaId, s]))
  const selecionados = slots.filter((id): id is string => id !== null)

  function setSlot(index: number, atletaId: string) {
    setSlots((prev) => {
      const next = [...prev]
      next[index] = atletaId
      return next
    })
  }

  function limparSlot(index: number) {
    setSlots((prev) => {
      const next = [...prev]
      next[index] = null
      return next
    })
  }

  const metricas = METRICAS_COMPARATIVO[categoria]

  return (
    <div className="rounded-lg border border-brand-300 bg-white">
      <div className="border-b border-brand-200 px-4 py-3">
        <p className="text-sm font-medium text-brand-950">Comparativo entre atletas</p>
        <p className="text-xs text-brand-500">Escolha até {MAX_SLOTS} atletas e uma categoria para comparar</p>
      </div>

      <div className="p-4">
        <div className="mb-6 grid grid-cols-4 gap-3">
          {slots.map((atletaId, index) => {
            const atleta = atletaId ? atletaPorId.get(atletaId) : null
            const disponiveis = atletas.filter((a) => !selecionados.includes(a.id) || a.id === atletaId)

            return (
              <div key={index} className="rounded-lg border border-brand-300 bg-brand-50 p-3">
                {atleta ? (
                  <div className="flex flex-col items-center text-center">
                    <button
                      type="button"
                      onClick={() => limparSlot(index)}
                      className="self-end text-brand-400 hover:text-brand-950"
                      aria-label="Remover atleta"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    {atleta.foto_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={atleta.foto_url}
                        alt={atleta.nome_profissional}
                        className="h-14 w-14 shrink-0 rounded-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-200 text-brand-500">
                        <User className="h-6 w-6" strokeWidth={1.5} />
                      </div>
                    )}
                    <Link
                      href={`/elenco/${atleta.id}`}
                      className="mt-2 truncate text-xs font-semibold text-brand-950 hover:underline"
                    >
                      {atleta.nome_profissional}
                    </Link>
                    <p className="text-[11px] text-brand-500">{atleta.posicao}</p>
                  </div>
                ) : (
                  <div className="flex h-[122px] flex-col items-center justify-center gap-2">
                    <Select value="" onValueChange={(v) => setSlot(index, v)}>
                      <SelectTrigger className="w-full text-xs">
                        <SelectValue placeholder="Adicionar atleta" />
                      </SelectTrigger>
                      <SelectContent>
                        {disponiveis.map((a) => (
                          <SelectItem key={a.id} value={a.id}>
                            {a.nome_profissional}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <Tabs value={categoria} onValueChange={(v) => setCategoria(v as CategoriaComparativoAtleta)}>
          <TabsList>
            {CATEGORIAS_COMPARATIVO.map((c) => (
              <TabsTrigger key={c.key} value={c.key}>
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={categoria}>
            {selecionados.length < 2 ? (
              <EmptyState
                icon={User}
                title="Selecione ao menos 2 atletas"
                subtitle="Use os campos acima para escolher quem comparar."
              />
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-brand-200">
                    <th className="py-2 text-left text-[11px] font-medium uppercase tracking-wide text-brand-500">
                      Métrica
                    </th>
                    {selecionados.map((id) => (
                      <th
                        key={id}
                        className="py-2 text-center text-[11px] font-medium uppercase tracking-wide text-brand-500"
                      >
                        {atletaPorId.get(id)?.nome_profissional}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {metricas.map((metrica) => {
                    const valores = selecionados.map((id) => {
                      const snap = snapshotPorId.get(id)
                      const valor = snap?.[categoria]?.[metrica.key as never] as number | null | undefined
                      return typeof valor === 'number' ? valor : null
                    })

                    const validos = valores.filter((v): v is number => v !== null)
                    const melhor =
                      metrica.melhorQuando === 'neutro' || validos.length < 2 || new Set(validos).size < 2
                        ? null
                        : metrica.melhorQuando === 'maior'
                          ? Math.max(...validos)
                          : Math.min(...validos)

                    return (
                      <tr key={metrica.key} className="border-b border-brand-100">
                        <td className="py-2 text-xs text-brand-500">{metrica.label}</td>
                        {valores.map((valor, i) => {
                          const ganhou = melhor !== null && valor === melhor
                          return (
                            <td
                              key={selecionados[i]}
                              className={cn(
                                'py-2 text-center tabular-nums text-brand-950',
                                ganhou && 'font-bold'
                              )}
                            >
                              {valor === null ? (
                                '—'
                              ) : (
                                <span className="inline-flex items-center gap-1">
                                  {ganhou && <ArrowUp className="h-3 w-3" />}
                                  {metrica.formatar(valor)}
                                </span>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
