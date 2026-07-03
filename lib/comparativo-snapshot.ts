import { format, startOfWeek, subDays } from 'date-fns'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

type Supabase = SupabaseClient<Database>

export interface SnapshotAtleta {
  atletaId: string
  carga: {
    cargaSemana: number | null
    acwr: number | null
    monotonia: number | null
    strain: number | null
  } | null
  qep: {
    fadiga: number
    qualidade_sono: number
    dor_muscular_geral: number
    nivel_estresse: number
    humor: number
    soma_wbs: number | null
    recuperacao: number | null
  } | null
  gps: {
    distance_km: number | null
    dist_alta_intensidade_m: number | null
    sprints: number | null
    top_speed_kmh: number | null
    player_load: number | null
    minutagem_efetiva: number | null
  } | null
  numeros: {
    jogos: number
    minutos: number
    titularidades: number
    gols: number
    assistencias: number
    cartoes_amarelos: number
    cartoes_vermelhos: number
    sj_cm: number | null
    cmj_cm: number | null
    velocidade_30m: number | null
    cmj_potencia_w_kg: number | null
  } | null
}

export async function buildSnapshotsComparativo(
  supabase: Supabase,
  clubeId: string
): Promise<SnapshotAtleta[]> {
  const hoje = new Date()
  const temporadaAtual = hoje.getFullYear()
  const semanaInicio = format(startOfWeek(hoje, { weekStartsOn: 1 }), 'yyyy-MM-dd')
  const dias28Inicio = format(subDays(hoje, 27), 'yyyy-MM-dd')

  const { data: atletas } = await supabase
    .from('atletas')
    .select('id')
    .eq('clube_id', clubeId)
    .eq('ativo', true)

  const atletaIds = (atletas ?? []).map((a) => a.id)
  if (atletaIds.length === 0) return []

  const [{ data: acwrSemana }, { data: qep28 }, { data: sessoes }, { data: minutagem }, { data: avaliacoes }] =
    await Promise.all([
      supabase.from('v_acwr').select('*').eq('semana_inicio', semanaInicio).in('atleta_id', atletaIds),
      supabase
        .from('qep_respostas')
        .select('*')
        .eq('tipo', 'pre')
        .gte('data', dias28Inicio)
        .in('atleta_id', atletaIds)
        .order('data', { ascending: false }),
      supabase.from('sessoes_treino').select('id, data').gte('data', dias28Inicio),
      supabase.from('v_minutagem_atleta').select('*').eq('temporada', temporadaAtual).in('atleta_id', atletaIds),
      supabase.from('avaliacoes_fisicas').select('*').in('atleta_id', atletaIds).order('data_coleta', { ascending: false }),
    ])

  const sessaoData = new Map((sessoes ?? []).map((s) => [s.id, s.data]))
  const sessaoIds = (sessoes ?? []).map((s) => s.id)

  const { data: gps28 } = sessaoIds.length
    ? await supabase.from('gps_dados').select('*').in('sessao_id', sessaoIds).in('atleta_id', atletaIds)
    : { data: [] }

  const qepLatest = new Map<string, NonNullable<typeof qep28>[number]>()
  for (const r of qep28 ?? []) {
    if (!qepLatest.has(r.atleta_id)) qepLatest.set(r.atleta_id, r)
  }

  const gpsSorted = [...(gps28 ?? [])].sort((a, b) =>
    (sessaoData.get(b.sessao_id) ?? '').localeCompare(sessaoData.get(a.sessao_id) ?? '')
  )
  const gpsLatest = new Map<string, (typeof gpsSorted)[number]>()
  for (const r of gpsSorted) {
    if (!gpsLatest.has(r.atleta_id)) gpsLatest.set(r.atleta_id, r)
  }

  const avaliacaoLatest = new Map<string, NonNullable<typeof avaliacoes>[number]>()
  for (const a of avaliacoes ?? []) {
    if (!avaliacaoLatest.has(a.atleta_id)) avaliacaoLatest.set(a.atleta_id, a)
  }

  const acwrPorAtleta = new Map((acwrSemana ?? []).map((r) => [r.atleta_id, r]))
  const minutagemPorAtleta = new Map((minutagem ?? []).map((r) => [r.atleta_id, r]))

  return atletaIds.map((atletaId) => {
    const acwr = acwrPorAtleta.get(atletaId)
    const qep = qepLatest.get(atletaId)
    const gps = gpsLatest.get(atletaId)
    const minutos = minutagemPorAtleta.get(atletaId)
    const avaliacao = avaliacaoLatest.get(atletaId)

    return {
      atletaId,
      carga: acwr
        ? {
            cargaSemana: acwr.carga_semanal,
            acwr: acwr.acwr,
            monotonia: acwr.monotonia,
            strain: acwr.strain,
          }
        : null,
      qep: qep
        ? {
            fadiga: qep.fadiga,
            qualidade_sono: qep.qualidade_sono,
            dor_muscular_geral: qep.dor_muscular_geral,
            nivel_estresse: qep.nivel_estresse,
            humor: qep.humor,
            soma_wbs:
              qep.soma_wbs ?? qep.fadiga + qep.qualidade_sono + qep.dor_muscular_geral + qep.nivel_estresse + qep.humor,
            recuperacao: qep.recuperacao,
          }
        : null,
      gps: gps
        ? {
            distance_km: gps.distance_km,
            dist_alta_intensidade_m: gps.dist_alta_intensidade_m,
            sprints: gps.sprints,
            top_speed_kmh: gps.top_speed_kmh,
            player_load: gps.player_load,
            minutagem_efetiva: gps.minutagem_efetiva,
          }
        : null,
      numeros: minutos || avaliacao
        ? {
            jogos: minutos?.jogos ?? 0,
            minutos: minutos?.minutos ?? 0,
            titularidades: minutos?.titularidades ?? 0,
            gols: minutos?.gols ?? 0,
            assistencias: minutos?.assistencias ?? 0,
            cartoes_amarelos: minutos?.cartoes_amarelos ?? 0,
            cartoes_vermelhos: minutos?.cartoes_vermelhos ?? 0,
            sj_cm: avaliacao?.sj_cm ?? null,
            cmj_cm: avaliacao?.cmj_cm ?? null,
            velocidade_30m: avaliacao?.velocidade_30m ?? null,
            cmj_potencia_w_kg: avaliacao?.cmj_potencia_w_kg ?? null,
          }
        : null,
    }
  })
}
