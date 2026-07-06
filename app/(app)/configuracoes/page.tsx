import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/shared/page-header'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { TorneiosConfig } from '@/components/configuracoes/torneios-config'
import { FormularioConfig } from '@/components/configuracoes/formulario-config'
import { getUsuario } from '@/lib/queries'

export default async function ConfiguracoesPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const usuario = await getUsuario(user!.id)
  if (!usuario) return null

  const [{ data: torneios }, { data: configFormulario }, { data: clube }] = await Promise.all([
    supabase.from('torneios').select('*').eq('clube_id', usuario.clube_id).order('temporada', { ascending: false }).order('nome'),
    supabase.from('config_formulario').select('*').eq('clube_id', usuario.clube_id).order('tipo').order('ordem'),
    supabase.from('clubes').select('id, nome, logo_url, plano').eq('id', usuario.clube_id).single(),
  ])

  return (
    <div>
      <PageHeader title="Configurações" subtitle="Gerencie torneios, formulários e preferências do clube" />

      <Tabs defaultValue="torneios">
        <TabsList>
          <TabsTrigger value="torneios">Torneios</TabsTrigger>
          <TabsTrigger value="formulario">Formulários</TabsTrigger>
          <TabsTrigger value="clube">Clube</TabsTrigger>
        </TabsList>

        <TabsContent value="torneios">
          <TorneiosConfig torneios={torneios ?? []} />
        </TabsContent>

        <TabsContent value="formulario">
          <FormularioConfig itens={configFormulario ?? []} />
        </TabsContent>

        <TabsContent value="clube">
          <div className="rounded-lg border border-brand-300 bg-white p-6">
            <div className="flex flex-col gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-brand-500 mb-1">Nome do clube</p>
                <p className="text-sm font-semibold text-brand-950">{clube?.nome ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-brand-500 mb-1">Plano</p>
                <span className="inline-block rounded-full border border-brand-300 px-3 py-0.5 text-xs font-medium uppercase tracking-wide text-brand-700">
                  {clube?.plano ?? '—'}
                </span>
              </div>
              {clube?.logo_url && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-brand-500 mb-2">Logo</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={clube.logo_url} alt="Logo do clube" className="h-16 w-16 rounded-lg object-contain border border-brand-200" />
                </div>
              )}
              <p className="text-xs text-brand-500">Para alterar dados do clube, entre em contato com o suporte.</p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
