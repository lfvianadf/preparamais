import { z } from 'zod'

export const posicoes = [
  'Goleiro',
  'Zagueiro',
  'Lateral Direito',
  'Lateral Esquerdo',
  'Volante',
  'Meio-Campo',
  'Meia-Atacante',
  'Atacante',
  'Centroavante',
  'Ponta Direita',
  'Ponta Esquerda',
] as const

export const categorias = ['Profissional', 'Sub-23', 'Sub-20', 'Sub-17', 'Sub-15'] as const

export const atletaSchema = z.object({
  nome_completo: z.string().min(2),
  nome_profissional: z.string().min(2),
  posicao: z.enum(posicoes),
  categoria: z.enum(categorias),
  data_nascimento: z.string().min(1),
  foto_url: z.string().url().optional().or(z.literal('')),
})

export type AtletaInput = z.infer<typeof atletaSchema>
