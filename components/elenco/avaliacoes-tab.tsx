'use client'

import { useState } from 'react'
import { ClipboardCheck } from 'lucide-react'
import type { Database } from '@/types/database.types'
import { EmptyState } from '@/components/shared/empty-state'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AvaliacaoDetalhe } from '@/components/avaliacoes/avaliacao-detalhe'
import { formatDate } from '@/lib/utils'

type Avaliacao = Database['public']['Tables']['avaliacoes_fisicas']['Row']

export function AvaliacoesTab({ avaliacoes }: { avaliacoes: Avaliacao[] }) {
  const [selecionada, setSelecionada] = useState<Avaliacao | null>(null)

  if (avaliacoes.length === 0) {
    return <EmptyState icon={ClipboardCheck} title="Nenhuma avaliação registrada" />
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-4">
        {avaliacoes.map((avaliacao) => (
          <button
            key={avaliacao.id}
            type="button"
            onClick={() => setSelecionada(avaliacao)}
            className="rounded-lg border border-brand-300 bg-white p-4 text-left hover:bg-brand-50"
          >
            <p className="text-[11px] font-medium uppercase tracking-wide text-brand-500">
              Avaliação {avaliacao.numero_avaliacao}
            </p>
            <p className="mt-1 text-sm font-medium text-brand-950">{formatDate(avaliacao.data_coleta)}</p>
          </button>
        ))}
      </div>

      <Dialog open={!!selecionada} onOpenChange={(open) => !open && setSelecionada(null)}>
        <DialogContent className="max-h-[80vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selecionada && `Avaliação ${selecionada.numero_avaliacao} — ${formatDate(selecionada.data_coleta)}`}
            </DialogTitle>
          </DialogHeader>
          {selecionada && <AvaliacaoDetalhe avaliacao={selecionada} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}
