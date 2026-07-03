import { z } from 'zod'

export const cargaSchema = z.object({
  atleta_id: z.string().uuid(),
  sessao_id: z.string().uuid(),
  tempo_min: z.number().int().min(0).max(300),
  pse: z.number().int().min(1).max(10),
})

export type CargaInput = z.infer<typeof cargaSchema>
