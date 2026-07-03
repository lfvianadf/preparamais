import { format } from 'date-fns'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { DateFilter } from '@/components/shared/date-filter'
import { QepForm } from '@/components/qep/qep-form'
import { QepAdminTable } from '@/components/qep/qep-admin-table'
import { getUsuario, getAtletasAtivos } from '@/lib/queries'

export default async function QepPage({
  searchParams,
}: {
  searchParams: { data?: string }
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const usuario = await getUsuario(user!.id)

  if (usuario?.role === 'atleta') {
    return (
      <div>
        <PageHeader title="QEP" subtitle="Questionário de Estado de Prontidão" />
        <QepForm />
      </div>
    )
  }

  const data = searchParams.data ?? format(new Date(), 'yyyy-MM-dd')
  const [atletas, { data: respostas }] = await Promise.all([
    getAtletasAtivos(usuario!.clube_id),
    supabase.from('qep_respostas').select('*').eq('data', data),
  ])

  return (
    <div>
      <PageHeader
        title="QEP"
        subtitle="Respostas do elenco — use a coluna Link para copiar o acesso fixo de cada atleta"
        actions={<DateFilter data={data} basePath="/qep" />}
      />
      <QepAdminTable atletas={atletas} respostas={respostas ?? []} />
    </div>
  )
}
