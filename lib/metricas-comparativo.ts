export type CategoriaComparativo = 'carga' | 'qep' | 'gps' | 'avaliacoes'

export interface MetricaDef {
  key: string
  label: string
}

export const CATEGORIAS: { key: CategoriaComparativo; label: string }[] = [
  { key: 'carga', label: 'Carga' },
  { key: 'qep', label: 'QEP' },
  { key: 'gps', label: 'GPS' },
  { key: 'avaliacoes', label: 'Avaliações' },
]

export const METRICAS_POR_CATEGORIA: Record<CategoriaComparativo, MetricaDef[]> = {
  carga: [
    { key: 'cargaSemana', label: 'Carga semanal' },
    { key: 'acwr', label: 'ACWR' },
    { key: 'monotonia', label: 'Monotonia' },
  ],
  qep: [
    { key: 'soma_wbs', label: 'Soma WBS' },
    { key: 'fadiga', label: 'Fadiga' },
    { key: 'qualidade_sono', label: 'Qualidade do sono' },
    { key: 'dor_muscular_geral', label: 'Dor muscular geral' },
    { key: 'nivel_estresse', label: 'Nível de estresse' },
    { key: 'humor', label: 'Humor' },
    { key: 'recuperacao', label: 'Recuperação' },
  ],
  gps: [
    { key: 'distance_km', label: 'Distância (km)' },
    { key: 'sprints', label: 'Sprints' },
    { key: 'top_speed_kmh', label: 'Top speed (km/h)' },
    { key: 'player_load', label: 'Player load' },
    { key: 'dist_alta_intensidade_m', label: 'Distância em alta intensidade (m)' },
    { key: 'minutagem_efetiva', label: 'Minutagem efetiva' },
  ],
  avaliacoes: [
    { key: 'peso_kg', label: 'Peso (kg)' },
    { key: 'gordura_pct', label: 'Gordura (%)' },
    { key: 'sj_cm', label: 'SJ (cm)' },
    { key: 'cmj_cm', label: 'CMJ (cm)' },
    { key: 'cmj_potencia_w_kg', label: 'Potência CMJ (W/kg)' },
  ],
}

export const METRICA_LINHA_CARGA: MetricaDef = { key: 'cargaDiaria', label: 'Carga diária' }

export const GRAYS = ['#0A0A0A', '#404040', '#737373', '#171717', '#262626', '#000000']
export const DASHES = ['0', '6 4', '2 3', '8 2 2 2', '4 4 1 4', '10 3']
