import { z } from 'zod'

export const qepPublicoSchema = z.object({
  atleta_id: z.string().uuid(),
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

export type QepPublicoInput = z.infer<typeof qepPublicoSchema>
