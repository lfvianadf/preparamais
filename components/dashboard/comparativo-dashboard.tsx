'use client'

import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3 } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { EmptyState } from '@/components/shared/empty-state'
import {
  CATEGORIAS,
  METRICAS_POR_CATEGORIA,
  METRICA_LINHA_CARGA,
  GRAYS,
  DASHES,
  type CategoriaComparativo,
} from '@/lib/metricas-comparativo'

interface AtletaResumo {
  id: string
  nome: string
  posicao: string
  categoria: string
}

interface AcwrRow {
  atletaId: string
  nome: string
  cargaSemana: number
  acwr: number
  monotonia: number
}

type SeriePonto = Record<string, unknown> & { date: string; atletaId: string }

interface ComparativoDashboardProps {
  atletas: AtletaResumo[]
  acwrPorAtleta: AcwrRow[]
  cargaSeries: SeriePonto[]
  qepSeries: SeriePonto[]
  gpsSeries: SeriePonto[]
  avaliacoesSeries: (SeriePonto & { numero: number })[]
}

const MAX_ATLETAS_LINHA = 6

export function ComparativoDashboard({
  atletas,
  acwrPorAtleta,
  cargaSeries,
  qepSeries,
  gpsSeries,
  avaliacoesSeries,
}: ComparativoDashboardProps) {
  const [categoria, setCategoria] = useState<CategoriaComparativo>('carga')
  const [metrica, setMetrica] = useState(METRICAS_POR_CATEGORIA.carga[0].key)
  const [posicao, setPosicao] = useState('')
  const [categoriaElenco, setCategoriaElenco] = useState('')
  const [atletasSelecionados, setAtletasSelecionados] = useState<string[]>([])

  const posicoes = useMemo(() => Array.from(new Set(atletas.map((a) => a.posicao))).sort(), [atletas])
  const categorias = useMemo(() => Array.from(new Set(atletas.map((a) => a.categoria))).sort(), [atletas])

  const atletasFiltrados = useMemo(
    () =>
      atletas.filter(
        (a) => (!posicao || a.posicao === posicao) && (!categoriaElenco || a.categoria === categoriaElenco)
      ),
    [atletas, posicao, categoriaElenco]
  )

  function trocarCategoria(novaCategoria: string) {
    const cat = novaCategoria as CategoriaComparativo
    setCategoria(cat)
    setMetrica(METRICAS_POR_CATEGORIA[cat][0].key)
  }

  function toggleAtleta(id: string) {
    setAtletasSelecionados((prev) => {
      if (prev.includes(id)) return prev.filter((a) => a !== id)
      if (prev.length >= MAX_ATLETAS_LINHA) return prev
      return [...prev, id]
    })
  }

  const serieAtiva: SeriePonto[] =
    categoria === 'carga' ? cargaSeries : categoria === 'qep' ? qepSeries : categoria === 'gps' ? gpsSeries : avaliacoesSeries

  const nomesPorId = useMemo(() => new Map(atletas.map((a) => [a.id, a.nome])), [atletas])

  const barData = useMemo(() => {
    if (categoria === 'carga') {
      return atletasFiltrados.map((a) => {
        const row = acwrPorAtleta.find((r) => r.atletaId === a.id)
        const valor = row ? (row[metrica as keyof AcwrRow] as number) : 0
        return { nome: a.nome, valor }
      })
    }

    return atletasFiltrados.map((a) => {
      const pontos = serieAtiva.filter((p) => p.atletaId === a.id)
      const ultimo = pontos[pontos.length - 1]
      const valor = ultimo ? Number(ultimo[metrica] ?? 0) : 0
      return { nome: a.nome, valor }
    })
  }, [categoria, atletasFiltrados, acwrPorAtleta, serieAtiva, metrica])

  const temDadosBarra = barData.some((d) => d.valor && d.valor !== 0)

  const lineData = useMemo(() => {
    const metricaKey = categoria === 'carga' ? METRICA_LINHA_CARGA.key : metrica
    const serie = categoria === 'carga' ? cargaSeries : serieAtiva

    const eixoX = categoria === 'avaliacoes' ? 'numero' : 'date'
    const chaves = Array.from(new Set(serie.map((p) => String((p as Record<string, unknown>)[eixoX]))))
      .filter(Boolean)
      .sort()

    return chaves.map((chave) => {
      const linha: Record<string, unknown> = { eixo: chave }
      atletasSelecionados.forEach((atletaId) => {
        const ponto = serie.find(
          (p) => p.atletaId === atletaId && String((p as Record<string, unknown>)[eixoX]) === chave
        )
        linha[atletaId] = ponto ? (ponto as Record<string, unknown>)[metricaKey] ?? null : null
      })
      return linha
    })
  }, [categoria, metrica, serieAtiva, cargaSeries, atletasSelecionados])

  const temDadosLinha = atletasSelecionados.length > 0 && lineData.some((row) =>
    atletasSelecionados.some((id) => row[id] !== null && row[id] !== undefined)
  )

  return (
    <div className="rounded-lg border border-brand-300 bg-white">
      <div className="border-b border-brand-200 px-4 py-3">
        <p className="text-sm font-medium text-brand-950">Comparativo entre atletas</p>
        <p className="text-xs text-brand-500">Compare o elenco e acompanhe a evolução de atletas selecionados</p>
      </div>

      <div className="p-4">
        <Tabs value={categoria} onValueChange={trocarCategoria}>
          <TabsList>
            {CATEGORIAS.map((c) => (
              <TabsTrigger key={c.key} value={c.key}>
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={categoria}>
            <div className="flex flex-wrap items-center gap-3">
              <Select value={metrica} onValueChange={setMetrica}>
                <SelectTrigger className="w-56">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {METRICAS_POR_CATEGORIA[categoria].map((m) => (
                    <SelectItem key={m.key} value={m.key}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={posicao || '_todas'} onValueChange={(v) => setPosicao(v === '_todas' ? '' : v)}>
                <SelectTrigger className="w-44">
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

              <Select
                value={categoriaElenco || '_todas'}
                onValueChange={(v) => setCategoriaElenco(v === '_todas' ? '' : v)}
              >
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_todas">Todas as categorias</SelectItem>
                  {categorias.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="mt-6">
              <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-brand-500">
                Comparação do elenco
              </p>
              {!temDadosBarra ? (
                <EmptyState
                  icon={BarChart3}
                  title="Sem dados para esta métrica"
                  subtitle="Ajuste os filtros ou lance dados para visualizar a comparação."
                />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
                    <XAxis dataKey="nome" tick={{ fontSize: 11, fill: '#737373' }} interval={0} angle={-20} textAnchor="end" height={60} />
                    <YAxis tick={{ fontSize: 11, fill: '#737373' }} />
                    <Tooltip contentStyle={{ fontSize: 12, borderColor: '#D4D4D4' }} />
                    <Bar dataKey="valor" fill="#0A0A0A" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="mt-8">
              <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-brand-500">
                Evolução no tempo (selecione até {MAX_ATLETAS_LINHA} atletas)
              </p>

              <div className="mb-4 flex flex-wrap gap-2">
                {atletasFiltrados.map((a) => {
                  const ativo = atletasSelecionados.includes(a.id)
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleAtleta(a.id)}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        ativo
                          ? 'border-brand-950 bg-brand-950 text-white'
                          : 'border-brand-300 bg-white text-brand-950 hover:bg-brand-100'
                      }`}
                    >
                      {a.nome}
                    </button>
                  )
                })}
              </div>

              {!temDadosLinha ? (
                <EmptyState
                  icon={BarChart3}
                  title="Nenhum atleta selecionado ou sem dados"
                  subtitle="Selecione atletas com dados na métrica escolhida para ver a evolução."
                />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" vertical={false} />
                    <XAxis dataKey="eixo" tick={{ fontSize: 11, fill: '#737373' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#737373' }} />
                    <Tooltip
                      contentStyle={{ fontSize: 12, borderColor: '#D4D4D4' }}
                      formatter={(value, name) => [value, nomesPorId.get(String(name)) ?? String(name)]}
                    />
                    {atletasSelecionados.map((id, i) => (
                      <Line
                        key={id}
                        type="monotone"
                        dataKey={id}
                        name={id}
                        stroke={GRAYS[i % GRAYS.length]}
                        strokeDasharray={DASHES[i % DASHES.length] === '0' ? undefined : DASHES[i % DASHES.length]}
                        dot={{ r: 2 }}
                        connectNulls
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
