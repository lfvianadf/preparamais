import Link from 'next/link'
import { User } from 'lucide-react'
import type { Database } from '@/types/database.types'

type Atleta = Database['public']['Tables']['atletas']['Row']
type Estatistica = Database['public']['Tables']['estatisticas_partidas']['Row']

export function AtletaCard({
  atleta,
  estatistica,
}: {
  atleta: Atleta
  estatistica?: Estatistica
}) {
  return (
    <Link
      href={`/elenco/${atleta.id}`}
      className="group relative flex aspect-[3/4] flex-col overflow-hidden rounded-lg border border-brand-300 bg-brand-100"
    >
      {atleta.foto_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={atleta.foto_url}
          alt={atleta.nome_profissional}
          className="absolute inset-0 h-full w-full object-cover object-top transition-transform group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-brand-100">
          <User className="h-16 w-16 text-brand-300" strokeWidth={1} />
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-transparent to-brand-950/30" />

      {estatistica && (
        <span className="absolute right-3 top-3 rounded bg-brand-950 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
          {estatistica.jogos} jogos
        </span>
      )}

      {estatistica && (estatistica.cartoes_amarelos > 0 || estatistica.cartoes_vermelhos > 0) && (
        <span className="absolute left-3 top-3 rounded bg-white px-1.5 py-0.5 text-[11px] font-bold text-brand-950">
          {estatistica.cartoes_vermelhos > 0
            ? estatistica.cartoes_vermelhos
            : estatistica.cartoes_amarelos}
        </span>
      )}

      <div className="relative mt-auto flex items-end justify-between px-3 pb-2">
        <span className="text-[11px] font-medium uppercase tracking-wide text-white/90">
          {estatistica?.gols ?? 0} gols
        </span>
        <span className="text-[11px] font-medium uppercase tracking-wide text-white/90">
          {estatistica?.assistencias ?? 0} assist.
        </span>
      </div>

      <div className="relative border-t border-white/20 bg-brand-950 px-3 py-2">
        <p className="truncate text-sm font-semibold text-white">{atleta.nome_profissional}</p>
        <p className="text-xs uppercase tracking-wide text-white/60">{atleta.posicao}</p>
      </div>
    </Link>
  )
}
