import { z } from 'zod'

const n = z.number().optional()

export const avaliacaoSchema = z.object({
  atleta_id: z.string().uuid(),
  data_coleta: z.string().min(1),
  numero_avaliacao: z.number().int().min(1),
  temporada: z.number().int(),

  // Composição corporal
  peso_kg: n,
  estatura_m: n,
  imc: n,
  gordura_pct: n,
  massa_magra_pct: n,
  peso_muscular_kg: n,
  peso_gordura_kg: n,
  peso_osseo_kg: n,
  peso_residual_kg: n,
  peso_ideal_kg: n,
  dc_subescapular: n,
  dc_tricipital: n,
  dc_supra_iliaca: n,
  dc_abdominal: n,
  soma_dobras: n,
  punho_mm: n,
  femur_mm: n,

  // Saltos
  sj_cm: n,
  cmj_cm: n,
  cmj_potencia_w: n,
  cmj_potencia_w_kg: n,
  cmj_tempo_solo_ms: n,
  cmj_tempo_voo_ms: n,
  carga_otima_kg: n,

  // Força isométrica
  forca_ext_e_kg: n,
  forca_ext_d_kg: n,
  forca_flex_e_kg: n,
  forca_flex_d_kg: n,
  assimetria_quad_pct: n,
  assimetria_post_pct: n,
  relacao_iq_e_pct: n,
  relacao_iq_d_pct: n,
  forca_adu_e_kg: n,
  forca_adu_d_kg: n,
  assimetria_adu_pct: n,

  // Testes funcionais
  y_test_mid: n,
  y_test_mie: n,
  y_test_pct: n,
  single_hop_mid: n,
  single_hop_mie: n,
  single_hop_pct: n,
  triple_hop_mid: n,
  triple_hop_mie: n,
  triple_hop_pct: n,
  cross_hop_mid: n,
  cross_hop_mie: n,
  cross_hop_pct: n,
  slb_test_mid: n,
  slb_test_mie: n,
  slb_test_pct: n,
  flex_tornozelo_e: n,
  flex_tornozelo_d: n,
  flex_quadril: n,

  // Velocidade e agilidade
  velocidade_10m: n,
  velocidade_20m: n,
  velocidade_30m: n,
  t_car: n,
  soccer_test: n,
  agility_505: n,
})

export type AvaliacaoInput = z.infer<typeof avaliacaoSchema>
