import { z } from 'zod'

export const qepSchema = z.object({
  tipo: z.enum(['pre', 'pos']),
  fadiga: z.number().int().min(1).max(5),
  qualidade_sono: z.number().int().min(1).max(5),
  dor_muscular_geral: z.number().int().min(1).max(5),
  nivel_estresse: z.number().int().min(1).max(5),
  humor: z.number().int().min(1).max(5),
  regiao_dor: z.string().optional(),
  intensidade_dor: z.number().int().min(1).max(10).optional(),
  recuperacao: z.number().int().min(1).max(5).optional(),
})

export type QepInput = z.infer<typeof qepSchema>
