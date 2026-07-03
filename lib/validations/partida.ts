import { z } from 'zod'

export const partidaSchema = z.object({
  data: z.string().min(1),
  adversario: z.string().min(1),
  local: z.enum(['Casa', 'Fora', 'Neutro']),
  campeonato: z.string().optional(),
  gols_marcados: z.number().int().min(0),
  gols_sofridos: z.number().int().min(0),
})

export type PartidaInput = z.infer<typeof partidaSchema>

export const estatisticaPartidaSchema = z.object({
  partida_id: z.string().uuid(),
  atleta_id: z.string().uuid(),
  minutos_jogados: z.number().int().min(0).max(130),
  titular: z.boolean(),
  gols: z.number().int().min(0),
  assistencias: z.number().int().min(0),
  cartoes_amarelos: z.number().int().min(0).max(2),
  cartoes_vermelhos: z.number().int().min(0).max(1),
})

export type EstatisticaPartidaInput = z.infer<typeof estatisticaPartidaSchema>
