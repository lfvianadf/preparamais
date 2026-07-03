'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import { partidaSchema, type PartidaInput } from '@/lib/validations/partida'
import { criarPartida } from '@/app/(app)/minutagem/actions'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

export function PartidaForm({ onSuccess }: { onSuccess: () => void }) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { isSubmitting },
  } = useForm<PartidaInput>({
    resolver: zodResolver(partidaSchema),
    defaultValues: {
      data: format(new Date(), 'yyyy-MM-dd'),
      local: 'Casa',
      gols_marcados: 0,
      gols_sofridos: 0,
    },
  })

  async function onSubmit(values: PartidaInput) {
    setServerError(null)
    const result = await criarPartida(values)
    if (result?.error) {
      setServerError(result.error)
      return
    }
    router.refresh()
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="data">Data</Label>
          <Input id="data" type="date" {...register('data')} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Local</Label>
          <Select value={watch('local')} onValueChange={(v) => setValue('local', v as PartidaInput['local'])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Casa">Casa</SelectItem>
              <SelectItem value="Fora">Fora</SelectItem>
              <SelectItem value="Neutro">Neutro</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="adversario">Adversário</Label>
        <Input id="adversario" {...register('adversario')} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="campeonato">Campeonato (opcional)</Label>
        <Input id="campeonato" {...register('campeonato')} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="gols_marcados">Gols marcados</Label>
          <Input id="gols_marcados" type="number" min={0} {...register('gols_marcados', { valueAsNumber: true })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="gols_sofridos">Gols sofridos</Label>
          <Input id="gols_sofridos" type="number" min={0} {...register('gols_sofridos', { valueAsNumber: true })} />
        </div>
      </div>

      {serverError && <p className="text-xs text-brand-700">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
        {isSubmitting ? 'Salvando...' : 'Registrar partida'}
      </Button>
    </form>
  )
}
