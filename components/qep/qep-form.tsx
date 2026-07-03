'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { qepSchema, type QepInput } from '@/lib/validations/qep'
import { upsertQep } from '@/app/(app)/qep/actions'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const sliders: { name: keyof QepInput; label: string }[] = [
  { name: 'fadiga', label: 'Fadiga' },
  { name: 'qualidade_sono', label: 'Sono' },
  { name: 'dor_muscular_geral', label: 'Dor muscular' },
  { name: 'nivel_estresse', label: 'Estresse' },
  { name: 'humor', label: 'Humor' },
]

export function QepForm() {
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting },
  } = useForm<QepInput>({
    resolver: zodResolver(qepSchema),
    defaultValues: {
      tipo: 'pre',
      fadiga: 3,
      qualidade_sono: 3,
      dor_muscular_geral: 3,
      nivel_estresse: 3,
      humor: 3,
      recuperacao: 3,
    },
  })

  const tipo = watch('tipo')

  async function onSubmit(values: QepInput) {
    setServerError(null)
    setSuccess(false)
    const result = await upsertQep(values)
    if (result?.error) {
      setServerError(typeof result.error === 'string' ? result.error : 'Erro ao salvar.')
      return
    }
    setSuccess(true)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex max-w-md flex-col gap-6">
      <div className="flex gap-1 rounded-md border border-brand-300 p-0.5 w-fit">
        <button
          type="button"
          onClick={() => setValue('tipo', 'pre')}
          className={cn(
            'rounded px-3 py-1.5 text-sm font-medium',
            tipo === 'pre' ? 'bg-brand-950 text-white' : 'text-brand-500 hover:text-brand-950'
          )}
        >
          Pré-treino
        </button>
        <button
          type="button"
          onClick={() => setValue('tipo', 'pos')}
          className={cn(
            'rounded px-3 py-1.5 text-sm font-medium',
            tipo === 'pos' ? 'bg-brand-950 text-white' : 'text-brand-500 hover:text-brand-950'
          )}
        >
          Pós-treino
        </button>
      </div>

      {sliders.map(({ name, label }) => (
        <div key={name} className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor={name}>{label}</Label>
            <span className="text-sm tabular-nums text-brand-500">{watch(name)}</span>
          </div>
          <input
            id={name}
            type="range"
            min={1}
            max={5}
            {...register(name, { valueAsNumber: true })}
            className="accent-brand-950"
          />
        </div>
      ))}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="regiao_dor">Região de dor (opcional)</Label>
        <Input id="regiao_dor" {...register('regiao_dor')} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="intensidade_dor">Intensidade da dor (1-10)</Label>
        <Input
          id="intensidade_dor"
          type="number"
          min={1}
          max={10}
          {...register('intensidade_dor', { valueAsNumber: true })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="recuperacao">Recuperação</Label>
          <span className="text-sm tabular-nums text-brand-500">{watch('recuperacao')}</span>
        </div>
        <input
          id="recuperacao"
          type="range"
          min={1}
          max={5}
          {...register('recuperacao', { valueAsNumber: true })}
          className="accent-brand-950"
        />
      </div>

      {serverError && <p className="text-xs text-brand-700">{serverError}</p>}
      {success && <p className="text-xs text-brand-500">Respostas salvas.</p>}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Salvando...' : 'Enviar'}
      </Button>
    </form>
  )
}
