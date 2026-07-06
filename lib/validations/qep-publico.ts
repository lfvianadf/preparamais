import { z } from 'zod'

const camposBase = {
  atleta_id: z.string().uuid(),
  fadiga: z.number().int().min(0).max(5),
  qualidade_sono: z.number().int().min(0).max(5),
  dor_muscular_geral: z.number().int().min(0).max(5),
  nivel_estresse: z.number().int().min(0).max(5),
  humor: z.number().int().min(0).max(5),
  regiao_dor: z.string().optional(),
  intensidade_dor: z.number().int().min(1).max(10).optional(),
  recuperacao: z.number().int().min(0).max(10).optional(),
}

export const qepPreSchema = z.object({
  ...camposBase,
  tipo: z.literal('pre'),
  fadiga: z.number().int().min(1).max(5),
  qualidade_sono: z.number().int().min(1).max(5),
  dor_muscular_geral: z.number().int().min(1).max(5),
  nivel_estresse: z.number().int().min(1).max(5),
  humor: z.number().int().min(1).max(5),
})

export const qepPosSchema = z.object({
  atleta_id: z.string().uuid(),
  tipo: z.literal('pos'),
  fadiga: z.number().int().default(0),
  qualidade_sono: z.number().int().default(0),
  dor_muscular_geral: z.number().int().default(0),
  nivel_estresse: z.number().int().default(0),
  humor: z.number().int().default(0),
  recuperacao: z.number().int().min(1).max(10),
})

export const qepPublicoSchema = z.discriminatedUnion('tipo', [qepPreSchema, qepPosSchema])

export type QepPublicoInput = z.infer<typeof qepPublicoSchema>
export type QepPreInput = z.infer<typeof qepPreSchema>
export type QepPosInput = z.infer<typeof qepPosSchema>
