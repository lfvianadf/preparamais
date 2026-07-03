import { format } from 'date-fns'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { DateFilter } from '@/components/shared/date-filter'
import { QepForm } from '@/components/qep/qep-form'
import { QepAdminTable } from '@/components/qep/qep-admin-table'

export default async function QepPage({
  searchParams,
}: {
  searchParams: { data?: string }
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: usuario } = await supabase
    .from('usuarios')
    .select('role')
    .eq('id', user!.id)
    .single()

  if (usuario?.role === 'atleta') {
    return (
      <div>
        <PageHeader title="QEP" subtitle="Questionário de Estado de Prontidão" />
        <QepForm />
      </div>
    )
  }

  const data = searchParams.data ?? format(new Date(), 'yyyy-MM-dd')
  const [{ data: respostas }, { data: atletas }] = await Promise.all([
    supabase.from('qep_respostas').select('*').eq('data', data),
    supabase
      .from('atletas')
      .select('id, nome_profissional, posicao, foto_url')
      .eq('ativo', true)
      .order('nome_profissional'),
  ])

  return (
    <div>
      <PageHeader
        title="QEP"
        subtitle="Respostas do elenco — use a coluna Link para copiar o acesso fixo de cada atleta"
        actions={<DateFilter data={data} basePath="/qep" />}
      />
      <QepAdminTable atletas={atletas ?? []} respostas={respostas ?? []} />
    </div>
  )
}
