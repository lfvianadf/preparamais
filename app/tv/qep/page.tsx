import { createClient } from '@supabase/supabase-js'
import { format } from 'date-fns'
import { AutoRefresh } from '@/components/tv/auto-refresh'
import type { Database } from '@/types/database.types'

const DIMENSOES: { key: 'fadiga' | 'qualidade_sono' | 'dor_muscular_geral' | 'nivel_estresse' | 'humor'; label: string }[] = [
  { key: 'fadiga', label: 'Fadiga' },
  { key: 'qualidade_sono', label: 'Sono' },
  { key: 'dor_muscular_geral', label: 'Dor' },
  { key: 'nivel_estresse', label: 'Estresse' },
  { key: 'humor', label: 'Humor' },
]

export const dynamic = 'force-dynamic'

export default async function TvQepPage({ searchParams }: { searchParams: { clube?: string } }) {
  const supabase = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const today = format(new Date(), 'yyyy-MM-dd')

  let clubeQuery = supabase.from('clubes').select('*')
  clubeQuery = searchParams.clube ? clubeQuery.eq('slug', searchParams.clube) : clubeQuery.limit(1)
  const { data: clubes } = await clubeQuery
  const clube = clubes?.[0] ?? null

  if (!clube) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        <p className="text-sm text-white/60">Clube não encontrado. Use ?clube=slug-do-clube na URL.</p>
      </div>
    )
  }

  const { data: atletas } = await supabase
    .from('atletas')
    .select('id, nome_profissional, foto_url')
    .eq('clube_id', clube.id)
    .eq('ativo', true)
    .order('nome_profissional')

  const { data: respostas } = await supabase
    .from('qep_respostas')
    .select('*')
    .eq('data', today)
    .eq('tipo', 'pre')
    .in('atleta_id', (atletas ?? []).map((a) => a.id))

  const respostaPorAtleta = new Map((respostas ?? []).map((r) => [r.atleta_id, r]))

  return (
    <div className="min-h-screen bg-black p-10 text-white">
      <AutoRefresh intervalMs={60_000} />

      <div className="mb-10 flex items-center gap-4">
        {clube.logo_url && (
          <img src={clube.logo_url} alt={clube.nome} className="h-12 w-12 shrink-0 rounded-full object-cover object-center" />
        )}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{clube.nome}</h1>
          <p className="text-sm text-white/50">QEP do dia · {format(new Date(), 'dd/MM/yyyy')}</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-5">
        {(atletas ?? []).map((atleta) => {
          const resposta = respostaPorAtleta.get(atleta.id)
          const wbs =
            resposta &&
            (resposta.soma_wbs ??
              resposta.fadiga + resposta.qualidade_sono + resposta.dor_muscular_geral + resposta.nivel_estresse + resposta.humor)

          return (
            <div
              key={atleta.id}
              className={
                resposta
                  ? 'rounded-lg border border-white/20 bg-white/5 p-4'
                  : 'rounded-lg border border-dashed border-white/20 p-4'
              }
            >
              <div className="mb-3 flex items-center gap-3">
                {atleta.foto_url ? (
                  <img
                    src={atleta.foto_url}
                    alt={atleta.nome_profissional}
                    className="h-10 w-10 shrink-0 rounded-full object-cover object-top"
                  />
                ) : (
                  <div className="h-10 w-10 shrink-0 rounded-full bg-white/10" />
                )}
                <p className="text-sm font-medium leading-tight">{atleta.nome_profissional}</p>
              </div>

              {!resposta ? (
                <p className="text-xs text-white/40">Aguardando</p>
              ) : (
                <>
                  <p className="mb-2 text-3xl font-bold tabular-nums tracking-tight">{wbs}</p>
                  <div className="space-y-1.5">
                    {DIMENSOES.map((d) => (
                      <div key={d.key} className="flex items-center gap-2">
                        <span className="w-16 text-[10px] uppercase tracking-wide text-white/40">{d.label}</span>
                        <div className="h-1.5 flex-1 rounded-full bg-white/10">
                          <div
                            className="h-1.5 rounded-full bg-white"
                            style={{ width: `${(resposta[d.key] / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
