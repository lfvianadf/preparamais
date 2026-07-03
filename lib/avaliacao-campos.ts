export interface CampoAvaliacao {
  key: string
  label: string
  unidade?: string
}

export interface SecaoAvaliacao {
  titulo: string
  campos: CampoAvaliacao[]
}

export const SECOES_AVALIACAO: SecaoAvaliacao[] = [
  {
    titulo: 'Composição Corporal',
    campos: [
      { key: 'peso_kg', label: 'Peso', unidade: 'kg' },
      { key: 'estatura_m', label: 'Estatura', unidade: 'm' },
      { key: 'imc', label: 'IMC' },
      { key: 'gordura_pct', label: 'Gordura', unidade: '%' },
      { key: 'massa_magra_pct', label: 'Massa magra', unidade: '%' },
      { key: 'peso_muscular_kg', label: 'Peso muscular', unidade: 'kg' },
      { key: 'peso_gordura_kg', label: 'Peso de gordura', unidade: 'kg' },
      { key: 'peso_osseo_kg', label: 'Peso ósseo', unidade: 'kg' },
      { key: 'peso_residual_kg', label: 'Peso residual', unidade: 'kg' },
      { key: 'peso_ideal_kg', label: 'Peso ideal', unidade: 'kg' },
      { key: 'dc_subescapular', label: 'DC subescapular' },
      { key: 'dc_tricipital', label: 'DC tricipital' },
      { key: 'dc_supra_iliaca', label: 'DC supra-ilíaca' },
      { key: 'dc_abdominal', label: 'DC abdominal' },
      { key: 'soma_dobras', label: 'Soma das dobras' },
      { key: 'punho_mm', label: 'Punho', unidade: 'mm' },
      { key: 'femur_mm', label: 'Fêmur', unidade: 'mm' },
    ],
  },
  {
    titulo: 'Saltos (SJ, CMJ)',
    campos: [
      { key: 'sj_cm', label: 'SJ', unidade: 'cm' },
      { key: 'cmj_cm', label: 'CMJ', unidade: 'cm' },
      { key: 'cmj_potencia_w', label: 'Potência CMJ', unidade: 'W' },
      { key: 'cmj_potencia_w_kg', label: 'Potência CMJ', unidade: 'W/kg' },
      { key: 'cmj_tempo_solo_ms', label: 'Tempo solo CMJ', unidade: 'ms' },
      { key: 'cmj_tempo_voo_ms', label: 'Tempo de voo CMJ', unidade: 'ms' },
      { key: 'carga_otima_kg', label: 'Carga ótima', unidade: 'kg' },
    ],
  },
  {
    titulo: 'Força Isométrica',
    campos: [
      { key: 'forca_ext_e_kg', label: 'Força extensão E', unidade: 'kg' },
      { key: 'forca_ext_d_kg', label: 'Força extensão D', unidade: 'kg' },
      { key: 'forca_flex_e_kg', label: 'Força flexão E', unidade: 'kg' },
      { key: 'forca_flex_d_kg', label: 'Força flexão D', unidade: 'kg' },
      { key: 'assimetria_quad_pct', label: 'Assimetria quadríceps', unidade: '%' },
      { key: 'assimetria_post_pct', label: 'Assimetria posterior', unidade: '%' },
      { key: 'relacao_iq_e_pct', label: 'Relação IQ E', unidade: '%' },
      { key: 'relacao_iq_d_pct', label: 'Relação IQ D', unidade: '%' },
      { key: 'forca_adu_e_kg', label: 'Força adução E', unidade: 'kg' },
      { key: 'forca_adu_d_kg', label: 'Força adução D', unidade: 'kg' },
      { key: 'assimetria_adu_pct', label: 'Assimetria adução', unidade: '%' },
    ],
  },
  {
    titulo: 'Testes Funcionais (Y-Test, Hop Tests)',
    campos: [
      { key: 'y_test_mid', label: 'Y-Test MID' },
      { key: 'y_test_mie', label: 'Y-Test MIE' },
      { key: 'y_test_pct', label: 'Y-Test', unidade: '%' },
      { key: 'single_hop_mid', label: 'Single Hop MID' },
      { key: 'single_hop_mie', label: 'Single Hop MIE' },
      { key: 'single_hop_pct', label: 'Single Hop', unidade: '%' },
      { key: 'triple_hop_mid', label: 'Triple Hop MID' },
      { key: 'triple_hop_mie', label: 'Triple Hop MIE' },
      { key: 'triple_hop_pct', label: 'Triple Hop', unidade: '%' },
      { key: 'cross_hop_mid', label: 'Cross Hop MID' },
      { key: 'cross_hop_mie', label: 'Cross Hop MIE' },
      { key: 'cross_hop_pct', label: 'Cross Hop', unidade: '%' },
      { key: 'slb_test_mid', label: 'SLB Test MID' },
      { key: 'slb_test_mie', label: 'SLB Test MIE' },
      { key: 'slb_test_pct', label: 'SLB Test', unidade: '%' },
      { key: 'flex_tornozelo_e', label: 'Flexibilidade tornozelo E' },
      { key: 'flex_tornozelo_d', label: 'Flexibilidade tornozelo D' },
      { key: 'flex_quadril', label: 'Flexibilidade quadril' },
    ],
  },
  {
    titulo: 'Velocidade e Agilidade',
    campos: [
      { key: 'velocidade_10m', label: 'Velocidade 10m', unidade: 's' },
      { key: 'velocidade_20m', label: 'Velocidade 20m', unidade: 's' },
      { key: 'velocidade_30m', label: 'Velocidade 30m', unidade: 's' },
      { key: 't_car', label: 'T-CAR', unidade: 's' },
      { key: 'soccer_test', label: 'Soccer test', unidade: 's' },
      { key: 'agility_505', label: 'Agility 505', unidade: 's' },
    ],
  },
]
