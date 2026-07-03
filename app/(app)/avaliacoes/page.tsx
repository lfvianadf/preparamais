import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { AvaliacoesClient } from './avaliacoes-client'
import { HistoricoAvaliacoes } from '@/components/avaliacoes/historico-avaliacoes'
import { getUsuario, getAtletas } from '@/lib/queries'

export default async function AvaliacoesPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const usuario = await getUsuario(user!.id)
  if (!usuario) return null

  const [atletas, { data: avaliacoes }] = await Promise.all([
    getAtletas(usuario.clube_id),
    supabase.from('avaliacoes_fisicas').select('*').order('data_coleta', { ascending: false }),
  ])

  return (
    <div>
      <PageHeader title="Avaliações" subtitle="Avaliações físicas do elenco" />
      <AvaliacoesClient avaliacoes={avaliacoes ?? []} atletas={atletas} />
      <div className="mt-8">
        <HistoricoAvaliacoes avaliacoes={avaliacoes ?? []} atletas={atletas} />
      </div>
    </div>
  )
}
