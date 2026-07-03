'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { salvarEstatisticasPartida } from '@/app/(app)/minutagem/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import type { Database } from '@/types/database.types'

type Atleta = Database['public']['Tables']['atletas']['Row']
type Estatistica = Database['public']['Tables']['estatisticas_atleta_partida']['Row']

interface LinhaEstatistica {
  minutos_jogados: number
  titular: boolean
  gols: number
  assistencias: number
  cartoes_amarelos: number
  cartoes_vermelhos: number
}

export function EstatisticasPartidaForm({
  partidaId,
  atletas,
  estatisticasExistentes,
}: {
  partidaId: string
  atletas: Atleta[]
  estatisticasExistentes: Estatistica[]
}) {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const inicial = new Map(estatisticasExistentes.map((e) => [e.atleta_id, e]))
  const [valores, setValores] = useState<Record<string, LinhaEstatistica>>(
    Object.fromEntries(
      atletas.map((a) => {
        const existente = inicial.get(a.id)
        return [
          a.id,
          {
            minutos_jogados: existente?.minutos_jogados ?? 0,
            titular: existente?.titular ?? false,
            gols: existente?.gols ?? 0,
            assistencias: existente?.assistencias ?? 0,
            cartoes_amarelos: existente?.cartoes_amarelos ?? 0,
            cartoes_vermelhos: existente?.cartoes_vermelhos ?? 0,
          },
        ]
      })
    )
  )

  function update<K extends keyof LinhaEstatistica>(atletaId: string, campo: K, valor: LinhaEstatistica[K]) {
    setValores((prev) => ({ ...prev, [atletaId]: { ...prev[atletaId], [campo]: valor } }))
  }

  async function handleSalvar() {
    setError(null)
    setIsSaving(true)

    const rows = atletas
      .filter((a) => valores[a.id].minutos_jogados > 0)
      .map((a) => ({
        partida_id: partidaId,
        atleta_id: a.id,
        ...valores[a.id],
      }))

    const result = await salvarEstatisticasPartida(partidaId, rows)
    setIsSaving(false)
    if (result?.error) {
      setError(result.error)
      return
    }
    router.refresh()
  }

  return (
    <div className="border-t border-brand-200 bg-brand-50 p-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Atleta</TableHead>
            <TableHead>Minutos</TableHead>
            <TableHead>Titular</TableHead>
            <TableHead>Gols</TableHead>
            <TableHead>Assistências</TableHead>
            <TableHead>Cartões A</TableHead>
            <TableHead>Cartões V</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {atletas.map((atleta) => {
            const v = valores[atleta.id]
            return (
              <TableRow key={atleta.id}>
                <TableCell>{atleta.nome_profissional}</TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    max={130}
                    value={v.minutos_jogados}
                    onChange={(e) => update(atleta.id, 'minutos_jogados', Number(e.target.value))}
                    className="w-20"
                  />
                </TableCell>
                <TableCell>
                  <input
                    type="checkbox"
                    checked={v.titular}
                    onChange={(e) => update(atleta.id, 'titular', e.target.checked)}
                    className="h-4 w-4 accent-brand-950"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    value={v.gols}
                    onChange={(e) => update(atleta.id, 'gols', Number(e.target.value))}
                    className="w-16"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    value={v.assistencias}
                    onChange={(e) => update(atleta.id, 'assistencias', Number(e.target.value))}
                    className="w-16"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    max={2}
                    value={v.cartoes_amarelos}
                    onChange={(e) => update(atleta.id, 'cartoes_amarelos', Number(e.target.value))}
                    className="w-16"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={0}
                    max={1}
                    value={v.cartoes_vermelhos}
                    onChange={(e) => update(atleta.id, 'cartoes_vermelhos', Number(e.target.value))}
                    className="w-16"
                  />
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>

      {error && <p className="mt-3 text-xs text-brand-700">{error}</p>}

      <Button onClick={handleSalvar} disabled={isSaving} className="mt-4">
        {isSaving ? 'Salvando...' : 'Salvar estatísticas'}
      </Button>
    </div>
  )
}
