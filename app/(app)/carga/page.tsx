import { format } from 'date-fns'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState } from '@/components/shared/empty-state'
import { DateFilter } from '@/components/shared/date-filter'
import { CriarSessaoButton } from '@/components/carga/criar-sessao-button'
import { CargaForm } from '@/components/carga/carga-form'
import { Activity } from 'lucide-react'
import { getUsuario, getAtletasAtivos } from '@/lib/queries'

export default async function CargaPage({
  searchParams,
}: {
  searchParams: { data?: string }
}) {
  const data = searchParams.data ?? format(new Date(), 'yyyy-MM-dd')
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const usuario = await getUsuario(user!.id)
  if (!usuario) return null

  const [atletas, { data: sessoesData }] = await Promise.all([
    getAtletasAtivos(usuario.clube_id),
    supabase.from('sessoes_treino').select('*').eq('data', data).order('created_at'),
  ])
  const sessao = sessoesData?.[0] ?? null

  const { data: cargas } = sessao
    ? await supabase.from('cargas_diarias').select('*').eq('sessao_id', sessao.id)
    : { data: [] }

  return (
    <div>
      <PageHeader
        title="Lançamento de carga"
        subtitle="Tempo e PSE da sessão"
        actions={<DateFilter data={data} basePath="/carga" />}
      />

      {!sessao ? (
        <EmptyState
          icon={Activity}
          title="Nenhuma sessão para esta data"
          subtitle="Crie uma sessão de treino para lançar a carga."
          action={<CriarSessaoButton data={data} />}
        />
      ) : (
        <CargaForm sessaoId={sessao.id} atletas={atletas} cargasExistentes={cargas ?? []} />
      )}
    </div>
  )
}
