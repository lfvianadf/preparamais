'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Database } from '@/types/database.types'
import { salvarCargas } from '@/app/(app)/carga/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'

type Atleta = Database['public']['Tables']['atletas']['Row']
type Carga = Database['public']['Tables']['cargas_diarias']['Row']

interface CargaFormProps {
  sessaoId: string
  atletas: Atleta[]
  cargasExistentes: Carga[]
}

export function CargaForm({ sessaoId, atletas, cargasExistentes }: CargaFormProps) {
  const router = useRouter()
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const inicial = new Map(cargasExistentes.map((c) => [c.atleta_id, c]))
  const [valores, setValores] = useState<Record<string, { tempo_min: number; pse: number }>>(
    Object.fromEntries(
      atletas.map((a) => [
        a.id,
        {
          tempo_min: inicial.get(a.id)?.tempo_min ?? 0,
          pse: inicial.get(a.id)?.pse ?? 0,
        },
      ])
    )
  )

  function update(atletaId: string, campo: 'tempo_min' | 'pse', valor: number) {
    setValores((prev) => ({ ...prev, [atletaId]: { ...prev[atletaId], [campo]: valor } }))
  }

  async function handleSalvar() {
    setError(null)

    const lancados = atletas.filter((a) => valores[a.id].tempo_min > 0)
    const semPse = lancados.filter((a) => valores[a.id].pse < 1)
    if (semPse.length > 0) {
      setError(
        `Informe o PSE (1 a 10) para: ${semPse.map((a) => a.nome_profissional).join(', ')}.`
      )
      return
    }

    setIsSaving(true)
    const rows = lancados.map((a) => ({
      atleta_id: a.id,
      sessao_id: sessaoId,
      tempo_min: valores[a.id].tempo_min,
      pse: valores[a.id].pse,
    }))

    const result = await salvarCargas(rows)
    setIsSaving(false)
    if (result?.error) {
      setError(result.error)
      return
    }
    router.refresh()
  }

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Atleta</TableHead>
            <TableHead>Tempo (min)</TableHead>
            <TableHead>PSE</TableHead>
            <TableHead>Carga</TableHead>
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
                    max={300}
                    value={v.tempo_min}
                    onChange={(e) => update(atleta.id, 'tempo_min', Number(e.target.value))}
                    className="w-24"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={v.pse}
                    onChange={(e) => update(atleta.id, 'pse', Number(e.target.value))}
                    className="w-20"
                  />
                </TableCell>
                <TableCell className="font-medium tabular-nums">{v.tempo_min * v.pse}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>

      {error && <p className="mt-3 text-xs text-brand-700">{error}</p>}

      <Button onClick={handleSalvar} disabled={isSaving} className="mt-4">
        {isSaving ? 'Salvando...' : 'Salvar'}
      </Button>
    </div>
  )
}
