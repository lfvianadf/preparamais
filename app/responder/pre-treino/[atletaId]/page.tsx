import { createServiceClient } from '@/lib/supabase/service'
import { ResponderQepForm } from '@/components/responder/responder-qep-form'

export const dynamic = 'force-dynamic'

export default async function ResponderPreTreinoPage({ params }: { params: { atletaId: string } }) {
  const supabase = createServiceClient()

  const { data: atleta } = await supabase
    .from('atletas')
    .select('id, nome_profissional, posicao, foto_url, clube_id')
    .eq('id', params.atletaId)
    .eq('ativo', true)
    .single()

  if (!atleta) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-50 p-6 text-center">
        <p className="text-sm text-brand-500">Link inválido ou atleta não encontrado.</p>
      </div>
    )
  }

  const [{ data: clube }, { data: configBanco }] = await Promise.all([
    supabase.from('clubes').select('nome').eq('id', atleta.clube_id).single(),
    supabase.from('config_formulario').select('campo, pergunta, opcoes, ordem, ativo').eq('clube_id', atleta.clube_id).eq('tipo', 'pre').order('ordem'),
  ])

  return (
    <div className="min-h-screen bg-brand-50 px-4 py-10">
      <div className="mx-auto max-w-md rounded-lg border border-brand-300 bg-white p-6">
        {clube && <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-brand-500">{clube.nome}</p>}
        <h1 className="mb-6 text-xl font-semibold text-brand-950">QEP · Pré-treino</h1>
        <ResponderQepForm tipo="pre" atleta={atleta} configBanco={configBanco ?? []} />
      </div>
    </div>
  )
}
