import { format, startOfWeek, addDays } from 'date-fns'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { DateFilter } from '@/components/shared/date-filter'
import { GpsTable } from '@/components/gps/gps-table'
import { GpsLaunchDialog } from '@/components/gps/gps-launch-dialog'
import { PlanejadoRealizado } from '@/components/gps/planejado-realizado'
import { AcumuladoSemanal } from '@/components/gps/acumulado-semanal'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Satellite } from 'lucide-react'

export default async function GpsPage({
  searchParams,
}: {
  searchParams: { data?: string }
}) {
  const data = searchParams.data ?? format(new Date(), 'yyyy-MM-dd')
  const supabase = createClient()

  const { data: sessoesData } = await supabase
    .from('sessoes_treino')
    .select('*')
    .eq('data', data)
    .order('created_at')
  const sessao = sessoesData?.[0] ?? null

  const { data: atletas } = await supabase
    .from('atletas')
    .select('*')
    .eq('ativo', true)
    .order('nome_profissional')

  const { data: dados } = sessao
    ? await supabase.from('gps_dados').select('*').eq('sessao_id', sessao.id)
    : { data: [] }

  const inicioSemana = format(startOfWeek(new Date(data), { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const fimSemana = format(addDays(startOfWeek(new Date(data), { weekStartsOn: 1 }), 6), 'yyyy-MM-dd')

  const { data: sessoesSemana } = await supabase
    .from('sessoes_treino')
    .select('id')
    .gte('data', inicioSemana)
    .lte('data', fimSemana)
  const sessaoIdsSemana = (sessoesSemana ?? []).map((s) => s.id)

  const { data: metasIndividuais } = sessaoIdsSemana.length
    ? await supabase.from('v_gps_metas_individuais').select('*').in('sessao_id', sessaoIdsSemana)
    : { data: [] }

  const nomesPorId = new Map((atletas ?? []).map((a) => [a.id, a.nome_profissional]))
  const posicaoPorId = new Map((atletas ?? []).map((a) => [a.id, a.posicao]))

  const planejadoPorAtleta = new Map<
    string,
    {
      distanceReal: number
      distanceMeta: number
      daiReal: number
      daiMeta: number
      sprintsReal: number
      sprintsMeta: number
      acoesReal: number
      acoesMeta: number
    }
  >()

  for (const row of metasIndividuais ?? []) {
    const atual =
      planejadoPorAtleta.get(row.atleta_id) ?? {
        distanceReal: 0,
        distanceMeta: 0,
        daiReal: 0,
        daiMeta: 0,
        sprintsReal: 0,
        sprintsMeta: 0,
        acoesReal: 0,
        acoesMeta: 0,
      }
    atual.distanceReal += row.distance_km ?? 0
    atual.distanceMeta += row.distance_km_meta ?? 0
    atual.daiReal += row.dist_alta_intensidade_m ?? 0
    atual.daiMeta += row.dist_alta_int_m_meta ?? 0
    atual.sprintsReal += row.sprints ?? 0
    atual.sprintsMeta += row.sprints_meta ?? 0
    atual.acoesReal += row.acoes_intensas ?? 0
    atual.acoesMeta += row.acoes_intensas_meta ?? 0
    planejadoPorAtleta.set(row.atleta_id, atual)
  }

  const planejadoRows = Array.from(planejadoPorAtleta.entries()).map(([atletaId, agg]) => ({
    atletaId,
    nome: nomesPorId.get(atletaId) ?? '—',
    posicao: posicaoPorId.get(atletaId) ?? '—',
    ...agg,
    distanceMeta: agg.distanceMeta || null,
    daiMeta: agg.daiMeta || null,
    sprintsMeta: agg.sprintsMeta || null,
    acoesMeta: agg.acoesMeta || null,
  }))

  const temporadaAtual = new Date().getFullYear()
  const { data: sessoesTemporada } = await supabase
    .from('sessoes_treino')
    .select('id, data')
    .eq('temporada', temporadaAtual)
  const sessaoDataPorId = new Map((sessoesTemporada ?? []).map((s) => [s.id, s.data]))
  const sessaoIdsTemporada = (sessoesTemporada ?? []).map((s) => s.id)

  const { data: gpsTemporada } = sessaoIdsTemporada.length
    ? await supabase
        .from('gps_dados')
        .select('atleta_id, sessao_id, distance_km, sprints, top_speed_kmh, player_load')
        .in('sessao_id', sessaoIdsTemporada)
    : { data: [] }

  const acumuladoRows = (gpsTemporada ?? []).map((row) => {
    const dataSessao = sessaoDataPorId.get(row.sessao_id) ?? data
    return {
      atletaId: row.atleta_id,
      semanaInicio: format(startOfWeek(new Date(dataSessao), { weekStartsOn: 1 }), 'yyyy-MM-dd'),
      distance_km: row.distance_km,
      sprints: row.sprints,
      top_speed_kmh: row.top_speed_kmh,
      player_load: row.player_load,
    }
  })

  return (
    <div>
      <PageHeader
        title="GPS"
        subtitle="Dados de monitoramento físico"
        actions={
          <div className="flex items-center gap-3">
            <DateFilter data={data} basePath="/gps" />
            {sessao && <GpsLaunchDialog sessaoId={sessao.id} atletas={atletas ?? []} />}
          </div>
        }
      />

      <Tabs defaultValue="geral">
        <TabsList>
          <TabsTrigger value="geral">Dados gerais</TabsTrigger>
          <TabsTrigger value="planejado">Planejado vs Realizado</TabsTrigger>
          <TabsTrigger value="acumulado">Acumulado semanal</TabsTrigger>
        </TabsList>

        <TabsContent value="geral">
          {!sessao || !dados || dados.length === 0 ? (
            <EmptyState
              icon={Satellite}
              title="Nenhum dado de GPS para esta data"
              subtitle={!sessao ? 'Crie uma sessão de treino em /carga primeiro.' : undefined}
            />
          ) : (
            <GpsTable dados={dados} atletas={atletas ?? []} />
          )}
        </TabsContent>

        <TabsContent value="planejado">
          <PlanejadoRealizado rows={planejadoRows} />
        </TabsContent>

        <TabsContent value="acumulado">
          <AcumuladoSemanal
            rows={acumuladoRows}
            atletas={(atletas ?? []).map((a) => ({ id: a.id, nome: a.nome_profissional }))}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
