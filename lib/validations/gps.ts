import { z } from 'zod'

export const gpsSchema = z.object({
  atleta_id: z.string().uuid(),
  sessao_id: z.string().uuid(),
  minutagem_total: z.number().min(0).max(180).optional(),
  distance_km: z.number().min(0).optional(),
  dist_alta_intensidade_m: z.number().min(0).optional(),
  sprints: z.number().int().min(0).optional(),
  top_speed_kmh: z.number().min(0).optional(),
  player_load: z.number().min(0).optional(),
})

export type GpsInput = z.infer<typeof gpsSchema>
