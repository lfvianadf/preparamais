import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { ElencoClient } from './elenco-client'
import { getUsuario, getAtletas } from '@/lib/queries'

export default async function ElencoPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const usuario = await getUsuario(user!.id)
  if (!usuario) return null

  const temporadaAtual = new Date().getFullYear()
  const atletas = await getAtletas(usuario.clube_id)
  const atletaIds = atletas.map((a) => a.id)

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
      <ElencoClient atletas={atletas} estatisticas={estatisticas ?? []} />
    </div>
  )
}
