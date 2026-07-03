'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { gpsSchema, type GpsInput } from '@/lib/validations/gps'
import { upsertGps } from '@/app/(app)/gps/actions'
import type { Database } from '@/types/database.types'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'

type Atleta = Database['public']['Tables']['atletas']['Row']

export function GpsForm({
  sessaoId,
  atletas,
  onSuccess,
}: {
  sessaoId: string
  atletas: Atleta[]
  onSuccess: () => void
}) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<GpsInput>({ resolver: zodResolver(gpsSchema), defaultValues: { sessao_id: sessaoId } })

  async function onSubmit(values: GpsInput) {
    setServerError(null)
    const result = await upsertGps(values)
    if (result?.error) {
      setServerError('Não foi possível salvar.')
      return
    }
    router.refresh()
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label>Atleta</Label>
        <Select onValueChange={(value) => setValue('atleta_id', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Selecione o atleta" />
          </SelectTrigger>
          <SelectContent>
            {atletas.map((atleta) => (
              <SelectItem key={atleta.id} value={atleta.id}>
                {atleta.nome_profissional}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.atleta_id && <p className="text-xs text-brand-700">Selecione um atleta.</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="minutagem_total">Minutagem</Label>
          <Input
            id="minutagem_total"
            type="number"
            {...register('minutagem_total', { valueAsNumber: true })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="distance_km">Distância (km)</Label>
          <Input
            id="distance_km"
            type="number"
            step="0.1"
            {...register('distance_km', { valueAsNumber: true })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dist_alta_intensidade_m">DAI (m)</Label>
          <Input
            id="dist_alta_intensidade_m"
            type="number"
            step="1"
            {...register('dist_alta_intensidade_m', { valueAsNumber: true })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sprints">Sprints</Label>
          <Input id="sprints" type="number" {...register('sprints', { valueAsNumber: true })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="top_speed_kmh">Top speed (km/h)</Label>
          <Input
            id="top_speed_kmh"
            type="number"
            step="0.1"
            {...register('top_speed_kmh', { valueAsNumber: true })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="player_load">Player load</Label>
          <Input
            id="player_load"
            type="number"
            step="0.1"
            {...register('player_load', { valueAsNumber: true })}
          />
        </div>
      </div>

      {serverError && <p className="text-xs text-brand-700">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
        {isSubmitting ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  )
}
