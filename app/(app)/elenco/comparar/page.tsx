import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { ComparativoAtletas } from '@/components/elenco/comparativo-atletas'
import { buildSnapshotsComparativo } from '@/lib/comparativo-snapshot'

export default async function CompararAtletasPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: usuario } = await supabase
    .from('usuarios')
    .select('clube_id')
    .eq('id', user!.id)
    .single()

  const { data: atletas } = usuario
    ? await supabase
        .from('atletas')
        .select('id, nome_profissional, posicao, categoria, foto_url')
        .eq('clube_id', usuario.clube_id)
        .eq('ativo', true)
        .order('nome_profissional')
    : { data: [] }

  const snapshots = usuario ? await buildSnapshotsComparativo(supabase, usuario.clube_id) : []

  return (
    <div>
      <PageHeader title="Comparar atletas" subtitle="Compare até 4 atletas lado a lado" />
      <ComparativoAtletas atletas={atletas ?? []} snapshots={snapshots} />
    </div>
  )
}
