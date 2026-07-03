import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { ElencoClient } from './elenco-client'

export default async function ElencoPage() {
  const supabase = createClient()
  const { data: atletas } = await supabase.from('atletas').select('*').order('nome_profissional')

  const atletaIds = (atletas ?? []).map((a) => a.id)
  const temporadaAtual = new Date().getFullYear()

  const { data: estatisticas } = atletaIds.length
    ? await supabase
        .from('estatisticas_partidas')
        .select('*')
        .in('atleta_id', atletaIds)
        .eq('temporada', temporadaAtual)
    : { data: [] }

  return (
    <div>
      <PageHeader title="Elenco" subtitle="Atletas do clube" />
      <ElencoClient atletas={atletas ?? []} estatisticas={estatisticas ?? []} />
    </div>
  )
}
