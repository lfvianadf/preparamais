import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { AvaliacoesClient } from './avaliacoes-client'
import { HistoricoAvaliacoes } from '@/components/avaliacoes/historico-avaliacoes'

export default async function AvaliacoesPage() {
  const supabase = createClient()
  const [{ data: avaliacoes }, { data: atletas }] = await Promise.all([
    supabase.from('avaliacoes_fisicas').select('*').order('data_coleta', { ascending: false }),
    supabase.from('atletas').select('*').order('nome_profissional'),
  ])

  return (
    <div>
      <PageHeader title="Avaliações" subtitle="Avaliações físicas do elenco" />
      <AvaliacoesClient avaliacoes={avaliacoes ?? []} atletas={atletas ?? []} />

      <div className="mt-8">
        <HistoricoAvaliacoes avaliacoes={avaliacoes ?? []} atletas={atletas ?? []} />
      </div>
    </div>
  )
}
