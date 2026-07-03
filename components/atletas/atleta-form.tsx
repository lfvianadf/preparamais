'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { atletaSchema, posicoes, categorias, type AtletaInput } from '@/lib/validations/atleta'
import { createAtleta } from '@/app/(app)/elenco/actions'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

export function AtletaForm({ onSuccess }: { onSuccess: () => void }) {
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AtletaInput>({ resolver: zodResolver(atletaSchema) })

  async function onSubmit(values: AtletaInput) {
    setServerError(null)
    const result = await createAtleta(values)
    if (result?.error) {
      setServerError('Não foi possível salvar o atleta.')
      return
    }
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nome_completo">Nome completo</Label>
        <Input id="nome_completo" {...register('nome_completo')} />
        {errors.nome_completo && (
          <p className="text-xs text-brand-700">{errors.nome_completo.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nome_profissional">Nome profissional</Label>
        <Input id="nome_profissional" {...register('nome_profissional')} />
        {errors.nome_profissional && (
          <p className="text-xs text-brand-700">{errors.nome_profissional.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="posicao">Posição</Label>
          <select
            id="posicao"
            {...register('posicao')}
            className="rounded-md border border-brand-300 bg-brand-100 px-3 py-2 text-sm focus:outline-none focus:border-brand-950 focus:bg-white"
          >
            <option value="">Selecione</option>
            {posicoes.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {errors.posicao && <p className="text-xs text-brand-700">Selecione uma posição.</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="categoria">Categoria</Label>
          <select
            id="categoria"
            {...register('categoria')}
            className="rounded-md border border-brand-300 bg-brand-100 px-3 py-2 text-sm focus:outline-none focus:border-brand-950 focus:bg-white"
          >
            <option value="">Selecione</option>
            {categorias.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {errors.categoria && <p className="text-xs text-brand-700">Selecione uma categoria.</p>}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="data_nascimento">Data de nascimento</Label>
        <Input id="data_nascimento" type="date" {...register('data_nascimento')} />
        {errors.data_nascimento && (
          <p className="text-xs text-brand-700">{errors.data_nascimento.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="foto_url">URL da foto (opcional)</Label>
        <Input id="foto_url" {...register('foto_url')} />
      </div>

      {serverError && <p className="text-xs text-brand-700">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
        {isSubmitting ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  )
}
