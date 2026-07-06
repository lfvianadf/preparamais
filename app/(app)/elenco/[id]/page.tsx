import { notFound } from 'next/navigation'
import { User, Activity } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { cn, formatDate } from '@/lib/utils'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { DataTable } from '@/components/shared/data-table'
import { EmptyState } from '@/components/shared/empty-state'
import { AcwrChart } from '@/components/elenco/acwr-chart'
import { QepHistorico } from '@/components/elenco/qep-historico'
import { AvaliacoesTab } from '@/components/elenco/avaliacoes-tab'
import { ComparativoAtletas } from '@/components/elenco/comparativo-atletas'
import { buildSnapshotsComparativo } from '@/lib/comparativo-snapshot'

export default async function AtletaPerfilPage({ params }: { params: { id: string } }) {
  const supabase = createClient()

  const { data: atleta } = await supabase
    .from('atletas')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!atleta) notFound()

  const [{ data: acwrHistorico }, { data: qeps }, { data: gpsMetas }, { data: avaliacoes }, { data: estatisticasPartida }] =
    await Promise.all([
      supabase
        .from('v_acwr')
        .select('*')
        .eq('atleta_id', atleta.id)
        .order('semana_inicio', { ascending: true }),
      supabase
        .from('qep_respostas')
        .select('*')
        .eq('atleta_id', atleta.id)
        .order('data', { ascending: false }),
      supabase
        .from('v_gps_metas_individuais')
        .select('*')
        .eq('atleta_id', atleta.id)
        .order('data', { ascending: false }),
      supabase
        .from('avaliacoes_fisicas')
        .select('*')
        .eq('atleta_id', atleta.id)
        .order('data_coleta', { ascending: false }),
      supabase
        .from('estatisticas_atleta_partida')
        .select('*')
        .eq('atleta_id', atleta.id),
    ])

  const partidaIds = (estatisticasPartida ?? []).map((e) => e.partida_id)
  const { data: partidas } = partidaIds.length
    ? await supabase.from('partidas').select('*').in('id', partidaIds).order('data', { ascending: false })
    : { data: [] }

  const partidaPorId = new Map((partidas ?? []).map((p) => [p.id, p]))
  const linhasPartidas = (estatisticasPartida ?? [])
    .map((e) => ({ ...e, partida: partidaPorId.get(e.partida_id) }))
    .filter((row) => row.partida)
    .sort((a, b) => (a.partida!.data < b.partida!.data ? 1 : -1))

  const { data: atletasElenco } = await supabase
    .from('atletas')
    .select('id, nome_profissional, posicao, categoria, foto_url')
    .eq('clube_id', atleta.clube_id)
    .eq('ativo', true)
    .order('nome_profissional')

  const snapshotsComparativo = await buildSnapshotsComparativo(supabase, atleta.clube_id)

  function pctRealizado(real: number | null | undefined, meta: number | null | undefined) {
    if (real == null || meta == null || meta === 0) return null
    return Math.round((real / meta) * 100)
  }

  function celulaComMeta(real: number | null | undefined, meta: number | null | undefined, unidade: string) {
    if (real == null) return '—'
    const pct = pctRealizado(real, meta)
    if (meta == null || pct === null) return `${real.toFixed(1)} ${unidade}`
    return `${real.toFixed(1)} / ${meta.toFixed(1)} ${unidade} — ${pct}%`
  }

  return (
    <div>
      <div className="mb-8 flex items-center gap-4">
        {atleta.foto_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={atleta.foto_url}
            alt={atleta.nome_profissional}
            className="h-20 w-20 shrink-0 rounded-full object-cover object-top"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-brand-500">
            <User className="h-9 w-9" strokeWidth={1.5} />
          </div>
        )}
        <div>
          <h1 className="text-xl font-semibold text-brand-950">{atleta.nome_profissional}</h1>
          <p className="text-sm text-brand-500">
            {atleta.posicao} · {atleta.categoria}
            {atleta.data_nascimento && ` · ${formatDate(atleta.data_nascimento)}`}
          </p>
        </div>
      </div>

      <Tabs defaultValue="carga">
        <TabsList>
          <TabsTrigger value="carga">Carga</TabsTrigger>
          <TabsTrigger value="qep">QEP</TabsTrigger>
          <TabsTrigger value="gps">GPS</TabsTrigger>
          <TabsTrigger value="avaliacoes">Avaliações</TabsTrigger>
          <TabsTrigger value="partidas">Partidas</TabsTrigger>
          <TabsTrigger value="comparativo">Comparativo</TabsTrigger>
        </TabsList>

        <TabsContent value="carga">
          {!acwrHistorico || acwrHistorico.length === 0 ? (
            <EmptyState icon={Activity} title="Nenhum dado de carga" />
          ) : (
            <>
              <div className="mb-6">
                <AcwrChart rows={acwrHistorico} />
              </div>
              <DataTable
                rowKey={(row) => row.semana_inicio}
                data={acwrHistorico}
                columns={[
                  { header: 'Semana', cell: (row) => formatDate(row.semana_inicio) },
                  { header: 'Carga', cell: (row) => (row.carga_semanal ?? 0).toFixed(0) },
                  { header: 'Monotonia', cell: (row) => (row.monotonia ?? 0).toFixed(2) },
                  { header: 'Strain', cell: (row) => (row.strain ?? 0).toFixed(0) },
                  {
                    header: 'ACWR',
                    cell: (row) => (
                      <span className={cn((row.acwr ?? 0) > 1.3 && 'font-bold')}>{(row.acwr ?? 0).toFixed(2)}</span>
                    ),
                  },
                ]}
              />
            </>
          )}
        </TabsContent>

        <TabsContent value="qep">
          <QepHistorico rows={qeps ?? []} />
        </TabsContent>

        <TabsContent value="gps">
          {!gpsMetas || gpsMetas.length === 0 ? (
            <EmptyState icon={User} title="Nenhum dado de GPS" />
          ) : (
            <DataTable
              rowKey={(row) => `${row.sessao_id}-${row.data}`}
              data={gpsMetas}
              columns={[
                { header: 'Data', cell: (row) => formatDate(row.data) },
                {
                  header: 'Distância',
                  cell: (row) => celulaComMeta(row.distance_km, row.distance_km_meta, 'km'),
                },
                {
                  header: 'DAI',
                  cell: (row) => celulaComMeta(row.dist_alta_intensidade_m, row.dist_alta_int_m_meta, 'm'),
                },
                {
                  header: 'Sprints',
                  cell: (row) => celulaComMeta(row.sprints, row.sprints_meta, ''),
                },
                { header: 'Top speed', cell: (row) => (row.top_speed_kmh != null ? `${row.top_speed_kmh.toFixed(1)} km/h` : '—') },
                {
                  header: 'Ações intensas',
                  cell: (row) => celulaComMeta(row.acoes_intensas, row.acoes_intensas_meta, ''),
                },
                { header: 'Player load', cell: (row) => row.player_load?.toFixed(1) ?? '—' },
              ]}
            />
          )}
        </TabsContent>

        <TabsContent value="avaliacoes">
          <AvaliacoesTab avaliacoes={avaliacoes ?? []} />
        </TabsContent>

        <TabsContent value="partidas">
          {linhasPartidas.length === 0 ? (
            <EmptyState icon={Activity} title="Nenhuma partida registrada" />
          ) : (
            <DataTable
              rowKey={(row) => row.id}
              data={linhasPartidas}
              columns={[
                { header: 'Data', cell: (row) => formatDate(row.partida!.data) },
                { header: 'Adversário', cell: (row) => row.partida!.adversario },
                { header: 'Local', cell: (row) => row.partida!.local },
                { header: 'Resultado', cell: (row) => row.partida!.resultado ?? '—' },
                { header: 'Minutos', cell: (row) => row.minutos_jogados },
                { header: 'Titular', cell: (row) => (row.titular ? 'Sim' : 'Não') },
                { header: 'Gols', cell: (row) => row.gols },
                { header: 'Assistências', cell: (row) => row.assistencias },
                {
                  header: 'Cartões',
                  cell: (row) =>
                    [
                      row.cartoes_amarelos > 0 && `${row.cartoes_amarelos}A`,
                      row.cartoes_vermelhos > 0 && `${row.cartoes_vermelhos}V`,
                    ]
                      .filter(Boolean)
                      .join(' ') || '—',
                },
              ]}
            />
          )}
        </TabsContent>

        <TabsContent value="comparativo">
          <ComparativoAtletas
            atletas={atletasElenco ?? []}
            snapshots={snapshotsComparativo}
            atletaIdsIniciais={[atleta.id]}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
