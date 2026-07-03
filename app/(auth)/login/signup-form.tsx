'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signupSchema, type SignupInput } from '@/lib/validations/auth'
import { signup } from './signup-actions'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

export function SignupForm() {
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({ resolver: zodResolver(signupSchema) })

  async function onSubmit(values: SignupInput) {
    setServerError(null)
    const result = await signup(values)
    if (result?.error) {
      setServerError(typeof result.error === 'string' ? result.error : 'Erro ao criar conta.')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nomeClube">Nome do clube</Label>
        <Input id="nomeClube" {...register('nomeClube')} />
        {errors.nomeClube && <p className="text-xs text-brand-700">{errors.nomeClube.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nome">Seu nome</Label>
        <Input id="nome" {...register('nome')} />
        {errors.nome && <p className="text-xs text-brand-700">{errors.nome.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signup-email">E-mail</Label>
        <Input id="signup-email" type="email" autoComplete="email" {...register('email')} />
        {errors.email && <p className="text-xs text-brand-700">{errors.email.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signup-senha">Senha</Label>
        <Input
          id="signup-senha"
          type="password"
          autoComplete="new-password"
          {...register('senha')}
        />
        {errors.senha && <p className="text-xs text-brand-700">{errors.senha.message}</p>}
      </div>

      {serverError && <p className="text-xs text-brand-700">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
        {isSubmitting ? 'Criando conta...' : 'Criar conta'}
      </Button>
    </form>
  )
}
