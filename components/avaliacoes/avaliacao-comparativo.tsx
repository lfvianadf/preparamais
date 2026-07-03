import type { Database } from '@/types/database.types'
import { SECOES_AVALIACAO } from '@/lib/avaliacao-campos'
import { formatDate } from '@/lib/utils'

type Avaliacao = Database['public']['Tables']['avaliacoes_fisicas']['Row']

export function AvaliacaoComparativo({ a, b }: { a: Avaliacao; b: Avaliacao }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 text-sm font-medium text-brand-950">
        <p>Avaliação {a.numero_avaliacao} — {formatDate(a.data_coleta)}</p>
        <p>Avaliação {b.numero_avaliacao} — {formatDate(b.data_coleta)}</p>
      </div>

      {SECOES_AVALIACAO.map((secao) => (
        <div key={secao.titulo}>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-brand-500">{secao.titulo}</p>
          <div className="space-y-1">
            {secao.campos.map((campo) => {
              const valorA = a[campo.key as keyof Avaliacao] as number | null
              const valorB = b[campo.key as keyof Avaliacao] as number | null
              return (
                <div key={campo.key} className="grid grid-cols-[1fr_100px_100px] items-center gap-3 border-b border-brand-100 py-1.5">
                  <p className="text-xs text-brand-500">{campo.label}</p>
                  <p className="text-sm tabular-nums text-brand-950">
                    {valorA ?? '—'}
                    {valorA !== null && campo.unidade ? ` ${campo.unidade}` : ''}
                  </p>
                  <p className="text-sm tabular-nums text-brand-950">
                    {valorB ?? '—'}
                    {valorB !== null && campo.unidade ? ` ${campo.unidade}` : ''}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
