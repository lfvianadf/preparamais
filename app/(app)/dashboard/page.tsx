import { format, subDays, startOfWeek } from 'date-fns'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { EmptyState } from '@/components/shared/empty-state'
import { DataTable } from '@/components/shared/data-table'
import { QepDiaTable } from '@/components/dashboard/qep-dia-table'
import { Activity, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ComparativoDashboard } from '@/components/dashboard/comparativo-dashboard'

export default async function DashboardPage() {
  const supabase = createClient()
  const hoje = new Date()
  const today = format(hoje, 'yyyy-MM-dd')
  const semanaInicio = format(startOfWeek(hoje, { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const dias28 = Array.from({ length: 28 }, (_, i) => format(subDays(hoje, 27 - i), 'yyyy-MM-dd'))

  const [{ data: atletas }, { data: qep28 }, { data: sessoes }, { data: baseSemanal }, { data: acwrSemana }] =
    await Promise.all([
      supabase.from('atletas').select('id, nome_profissional, posicao, categoria').eq('ativo', true),
      supabase
        .from('qep_respostas')
        .select(
          'atleta_id, data, tipo, fadiga, qualidade_sono, dor_muscular_geral, nivel_estresse, humor, soma_wbs, recuperacao'
        )
        .gte('data', dias28[0])
        .lte('data', dias28[27]),
      supabase.from('sessoes_treino').select('id, data').gte('data', dias28[0]).lte('data', dias28[27]),
      supabase.from('v_base_semanal').select('*').eq('semana_inicio', semanaInicio),
      supabase.from('v_acwr').select('*').eq('semana_inicio', semanaInicio).order('acwr', { ascending: false }),
    ])

  const qepHoje = (qep28 ?? []).filter((row) => row.data === today)
  const qepHojePre = qepHoje.filter((row) => row.tipo === 'pre')

  const sessaoIdParaData = new Map((sessoes ?? []).map((s) => [s.id, s.data]))
  const sessaoIds = (sessoes ?? []).map((s) => s.id)

  const [{ data: cargas }, { data: gps28 }, { data: avaliacoes }] = await Promise.all([
    sessaoIds.length
      ? supabase.from('cargas_diarias').select('atleta_id, sessao_id, tempo_min, pse, carga_diaria').in('sessao_id', sessaoIds)
      : Promise.resolve({ data: [] }),
    sessaoIds.length
      ? supabase
          .from('gps_dados')
          .select('atleta_id, sessao_id, distance_km, sprints, top_speed_kmh, player_load, dist_alta_intensidade_m, minutagem_efetiva')
          .in('sessao_id', sessaoIds)
      : Promise.resolve({ data: [] }),
    supabase
      .from('avaliacoes_fisicas')
      .select('atleta_id, data_coleta, numero_avaliacao, peso_kg, gordura_pct, sj_cm, cmj_cm, cmj_potencia_w_kg')
      .order('data_coleta'),
  ])

  const totalAtletas = atletas?.length ?? 0
  const totalResponderam = qepHojePre.length
  const nomesPorId = new Map((atletas ?? []).map((a) => [a.id, a.nome_profissional]))
  const posicaoPorId = new Map((atletas ?? []).map((a) => [a.id, a.posicao]))

  const cargaMedia = baseSemanal?.length
    ? baseSemanal.reduce((acc, row) => acc + (row.carga_semanal ?? 0), 0) / baseSemanal.length
    : 0
  const acwrMedio = acwrSemana?.length
    ? acwrSemana.reduce((acc, row) => acc + (row.acwr ?? 0), 0) / acwrSemana.length
    : 0

  const qepRows = qepHoje.map((row) => ({
    atleta_id: row.atleta_id,
    nome: nomesPorId.get(row.atleta_id) ?? '—',
    posicao: posicaoPorId.get(row.atleta_id) ?? '—',
    fadiga: row.fadiga,
    qualidade_sono: row.qualidade_sono,
    dor_muscular_geral: row.dor_muscular_geral,
    nivel_estresse: row.nivel_estresse,
    humor: row.humor,
    recuperacao: row.recuperacao,
    somaWbs: row.soma_wbs ?? row.fadiga + row.qualidade_sono + row.dor_muscular_geral + row.nivel_estresse + row.humor,
    tipo: row.tipo,
  }))

  const acwrOrdenado = acwrSemana ?? []

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Visão geral do elenco" />

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Atletas ativos" value={totalAtletas} />
        <StatCard label="QEP hoje" value={`${totalResponderam}/${totalAtletas}`} />
        <StatCard label="Carga média da semana" value={cargaMedia.toFixed(0)} />
        <StatCard label="ACWR médio" value={acwrMedio.toFixed(2)} />
      </div>

      <div className="mt-8 grid grid-cols-2 gap-6">
        <div className="rounded-lg border border-brand-300 bg-white">
          <QepDiaTable rows={qepRows} />
        </div>

        <div className="rounded-lg border border-brand-300 bg-white">
          <div className="border-b border-brand-200 px-4 py-3">
            <p className="text-sm font-medium text-brand-950">Carga semanal</p>
          </div>
          {acwrOrdenado.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="Nenhuma carga lançada"
              subtitle="Lance a carga diária para ver o ACWR do elenco."
            />
          ) : (
            <DataTable
              rowKey={(row) => row.atleta_id}
              data={acwrOrdenado}
              columns={[
                { header: 'Atleta', cell: (row) => row.nome_profissional },
                { header: 'Posição', cell: (row) => row.posicao },
                { header: 'Carga', cell: (row) => (row.carga_semanal ?? 0).toFixed(0) },
                { header: 'Monotonia', cell: (row) => (row.monotonia ?? 0).toFixed(2) },
                { header: 'Strain', cell: (row) => (row.strain ?? 0).toFixed(0) },
                {
                  header: 'ACWR',
                  cell: (row) => {
                    const acwr = row.acwr ?? 0
                    return (
                      <span className={cn('inline-flex items-center gap-1', acwr > 1.5 && 'font-bold')}>
                        {acwr < 0.8 && <TrendingDown className="h-3.5 w-3.5 text-brand-500" />}
                        {acwr.toFixed(2)}
                      </span>
                    )
                  },
                },
              ]}
            />
          )}
        </div>
      </div>

      <div className="mt-8">
        <ComparativoDashboard
          atletas={(atletas ?? []).map((a) => ({
            id: a.id,
            nome: a.nome_profissional,
            posicao: a.posicao,
            categoria: a.categoria,
          }))}
          acwrPorAtleta={(acwrSemana ?? []).map((r) => ({
            atletaId: r.atleta_id,
            nome: r.nome_profissional,
            cargaSemana: r.carga_semanal ?? 0,
            acwr: r.acwr ?? 0,
            monotonia: r.monotonia ?? 0,
          }))}
          cargaSeries={dias28.flatMap((date) =>
            (atletas ?? []).map((atleta) => ({
              date,
              atletaId: atleta.id,
              cargaDiaria: (cargas ?? [])
                .filter((c) => c.atleta_id === atleta.id && sessaoIdParaData.get(c.sessao_id) === date)
                .reduce((acc, c) => acc + (c.carga_diaria ?? c.tempo_min * c.pse), 0),
            }))
          )}
          qepSeries={(qep28 ?? [])
            .filter((row) => row.tipo === 'pre')
            .map((row) => ({
              date: row.data,
              atletaId: row.atleta_id,
              soma_wbs:
                row.soma_wbs ?? row.fadiga + row.qualidade_sono + row.dor_muscular_geral + row.nivel_estresse + row.humor,
              fadiga: row.fadiga,
              qualidade_sono: row.qualidade_sono,
              dor_muscular_geral: row.dor_muscular_geral,
              nivel_estresse: row.nivel_estresse,
              humor: row.humor,
              recuperacao: row.recuperacao,
            }))}
          gpsSeries={(gps28 ?? []).map((row) => ({
            date: sessaoIdParaData.get(row.sessao_id) ?? '',
            atletaId: row.atleta_id,
            distance_km: row.distance_km,
            sprints: row.sprints,
            top_speed_kmh: row.top_speed_kmh,
            player_load: row.player_load,
            dist_alta_intensidade_m: row.dist_alta_intensidade_m,
            minutagem_efetiva: row.minutagem_efetiva,
          }))}
          avaliacoesSeries={(avaliacoes ?? []).map((row) => ({
            date: row.data_coleta,
            numero: row.numero_avaliacao,
            atletaId: row.atleta_id,
            peso_kg: row.peso_kg,
            gordura_pct: row.gordura_pct,
            sj_cm: row.sj_cm,
            cmj_cm: row.cmj_cm,
            cmj_potencia_w_kg: row.cmj_potencia_w_kg,
          }))}
        />
      </div>
    </div>
  )
}
