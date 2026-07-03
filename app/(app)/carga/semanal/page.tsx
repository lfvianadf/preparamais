import { startOfWeek, addDays, format } from 'date-fns'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { CargaSemanalGrid } from '@/components/carga/carga-semanal-grid'
import { Activity } from 'lucide-react'

export default async function CargaSemanalPage() {
  const supabase = createClient()
  const inicio = startOfWeek(new Date(), { weekStartsOn: 1 })
  const diasDatas = Array.from({ length: 7 }, (_, i) => format(addDays(inicio, i), 'yyyy-MM-dd'))

  const { data: atletas } = await supabase
    .from('atletas')
    .select('*')
    .eq('ativo', true)
    .order('nome_profissional')
  const { data: sessoes } = await supabase
    .from('sessoes_treino')
    .select('*')
    .gte('data', diasDatas[0])
    .lte('data', diasDatas[6])

  const sessaoIdParaData = new Map((sessoes ?? []).map((s) => [s.id, s.data]))
  const sessaoIds = (sessoes ?? []).map((s) => s.id)

  const { data: cargas } = sessaoIds.length
    ? await supabase.from('cargas_diarias').select('*').in('sessao_id', sessaoIds)
    : { data: [] }

  const linhas = (atletas ?? []).map((atleta) => {
    const cargasPorDia = diasDatas.map((dia) =>
      (cargas ?? [])
        .filter((c) => c.atleta_id === atleta.id && sessaoIdParaData.get(c.sessao_id) === dia)
        .reduce((acc, c) => acc + c.tempo_min * c.pse, 0)
    )
    return {
      atletaId: atleta.id,
      nome: atleta.nome_profissional,
      cargasPorDia,
      total: cargasPorDia.reduce((a, b) => a + b, 0),
    }
  })

  return (
    <div>
      <PageHeader title="Carga semanal" subtitle="Visão consolidada da semana atual" />
      {linhas.length === 0 ? (
        <EmptyState icon={Activity} title="Nenhum dado de carga nesta semana" />
      ) : (
        <CargaSemanalGrid
          dias={diasDatas.map((d) => format(new Date(d), 'dd/MM'))}
          linhas={linhas}
        />
      )}
    </div>
  )
}
