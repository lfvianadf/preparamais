import type { Database } from '@/types/database.types'
import { SECOES_AVALIACAO } from '@/lib/avaliacao-campos'

type Avaliacao = Database['public']['Tables']['avaliacoes_fisicas']['Row']

export function AvaliacaoDetalhe({ avaliacao }: { avaliacao: Avaliacao }) {
  return (
    <div className="space-y-6">
      {SECOES_AVALIACAO.map((secao) => (
        <div key={secao.titulo}>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-brand-500">
            {secao.titulo}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {secao.campos.map((campo) => {
              const valor = avaliacao[campo.key as keyof Avaliacao] as number | null
              return (
                <div key={campo.key} className="rounded-md border border-brand-200 bg-brand-50 px-3 py-2">
                  <p className="text-[11px] text-brand-500">{campo.label}</p>
                  <p className="text-sm font-medium tabular-nums text-brand-950">
                    {valor ?? '—'}
                    {valor !== null && campo.unidade ? ` ${campo.unidade}` : ''}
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
