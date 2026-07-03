import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: usuario } = await supabase
    .from('usuarios')
    .select('nome, clube_id')
    .eq('id', user!.id)
    .single()

  const { data: clube } = usuario
    ? await supabase.from('clubes').select('nome').eq('id', usuario.clube_id).single()
    : { data: null }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col md:pl-[240px]">
        <Header userName={usuario?.nome ?? user?.email ?? ''} clubName={clube?.nome ?? ''} />
        <main className="flex-1">
          <div className="mx-auto max-w-7xl px-6 py-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
