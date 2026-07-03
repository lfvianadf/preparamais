'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { User } from 'lucide-react'
import { qepPublicoSchema, type QepPublicoInput } from '@/lib/validations/qep-publico'
import { enviarQepPublico } from '@/app/responder/actions'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { CachedImg } from '@/components/shared/cached-img'
import type { Posicao } from '@/types/database.types'

interface AtletaResumo {
  id: string
  nome_profissional: string
  posicao: Posicao
  foto_url: string | null
}

const sliders: { name: keyof QepPublicoInput; label: string }[] = [
  { name: 'fadiga', label: 'Fadiga' },
  { name: 'qualidade_sono', label: 'Sono' },
  { name: 'dor_muscular_geral', label: 'Dor muscular' },
  { name: 'nivel_estresse', label: 'Estresse' },
  { name: 'humor', label: 'Humor' },
]

export function ResponderQepForm({ tipo, atleta }: { tipo: 'pre' | 'pos'; atleta: AtletaResumo }) {
  const [serverError, setServerError] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState(false)
  const {
    register,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<QepPublicoInput>({
    resolver: zodResolver(qepPublicoSchema),
    defaultValues: {
      atleta_id: atleta.id,
      tipo,
      fadiga: 3,
      qualidade_sono: 3,
      dor_muscular_geral: 3,
      nivel_estresse: 3,
      humor: 3,
      recuperacao: 3,
    },
  })

  async function onSubmit(values: QepPublicoInput) {
    setServerError(null)
    const result = await enviarQepPublico(values)
    if (result?.error) {
      setServerError(result.error)
      return
    }
    setSucesso(true)
  }

  if (sucesso) {
    return (
      <div className="flex flex-col items-center gap-2 py-12 text-center">
        <p className="text-lg font-semibold text-brand-950">Respostas enviadas, {atleta.nome_profissional}!</p>
        <p className="text-sm text-brand-500">Pode fechar esta página. Até a próxima sessão.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        {atleta.foto_url ? (
          <CachedImg
            src={atleta.foto_url}
            alt={atleta.nome_profissional}
            className="h-12 w-12 shrink-0 rounded-full object-cover object-top"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-500">
            <User className="h-5 w-5" strokeWidth={1.5} />
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-brand-950">{atleta.nome_profissional}</p>
          <p className="text-xs text-brand-500">{atleta.posicao}</p>
        </div>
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

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Enviando...' : 'Enviar'}
      </Button>
    </form>
  )
}
