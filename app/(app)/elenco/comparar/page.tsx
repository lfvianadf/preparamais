import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { ComparativoAtletas } from '@/components/elenco/comparativo-atletas'
import { buildSnapshotsComparativo } from '@/lib/comparativo-snapshot'
import { getUsuario, getAtletasAtivos } from '@/lib/queries'

export default async function CompararAtletasPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const usuario = await getUsuario(user!.id)
  if (!usuario) return null

  const [atletas, snapshots] = await Promise.all([
    getAtletasAtivos(usuario.clube_id),
    buildSnapshotsComparativo(supabase, usuario.clube_id),
  ])

  return (
    <div>
      <PageHeader title="Comparar atletas" subtitle="Compare até 4 atletas lado a lado" />
      <ComparativoAtletas
        atletas={atletas.map((a) => ({ id: a.id, nome_profissional: a.nome_profissional, posicao: a.posicao, categoria: a.categoria, foto_url: a.foto_url }))}
        snapshots={snapshots}
      />
    </div>
  )
}
