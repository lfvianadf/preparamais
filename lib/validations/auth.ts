import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(6),
})

export type LoginInput = z.infer<typeof loginSchema>

export const signupSchema = z.object({
  nomeClube: z.string().min(2),
  nome: z.string().min(2),
  email: z.string().email(),
  senha: z.string().min(6),
})

export type SignupInput = z.infer<typeof signupSchema>
