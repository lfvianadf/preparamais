export type CategoriaComparativoAtleta = 'carga' | 'qep' | 'gps' | 'numeros'

export interface MetricaComparativo {
  key: string
  label: string
  melhorQuando: 'maior' | 'menor' | 'neutro'
  formatar: (valor: number) => string
}

export const CATEGORIAS_COMPARATIVO: { key: CategoriaComparativoAtleta; label: string }[] = [
  { key: 'carga', label: 'Carga' },
  { key: 'qep', label: 'QEP' },
  { key: 'gps', label: 'GPS' },
  { key: 'numeros', label: 'Números' },
]

const fmt = (digitos: number) => (v: number) => v.toFixed(digitos)

export const METRICAS_COMPARATIVO: Record<CategoriaComparativoAtleta, MetricaComparativo[]> = {
  carga: [
    { key: 'cargaSemana', label: 'Carga semanal', melhorQuando: 'neutro', formatar: fmt(0) },
    { key: 'acwr', label: 'ACWR', melhorQuando: 'neutro', formatar: fmt(2) },
    { key: 'monotonia', label: 'Monotonia', melhorQuando: 'menor', formatar: fmt(2) },
    { key: 'strain', label: 'Strain', melhorQuando: 'menor', formatar: fmt(0) },
  ],
  qep: [
    { key: 'soma_wbs', label: 'Soma WBS', melhorQuando: 'maior', formatar: fmt(0) },
    { key: 'fadiga', label: 'Fadiga', melhorQuando: 'menor', formatar: fmt(0) },
    { key: 'qualidade_sono', label: 'Sono', melhorQuando: 'maior', formatar: fmt(0) },
    { key: 'dor_muscular_geral', label: 'Dor muscular', melhorQuando: 'menor', formatar: fmt(0) },
    { key: 'nivel_estresse', label: 'Estresse', melhorQuando: 'menor', formatar: fmt(0) },
    { key: 'humor', label: 'Humor', melhorQuando: 'maior', formatar: fmt(0) },
    { key: 'recuperacao', label: 'Recuperação', melhorQuando: 'maior', formatar: fmt(0) },
  ],
  gps: [
    { key: 'distance_km', label: 'Distância (km)', melhorQuando: 'maior', formatar: fmt(1) },
    { key: 'dist_alta_intensidade_m', label: 'DAI (m)', melhorQuando: 'maior', formatar: fmt(0) },
    { key: 'sprints', label: 'Sprints', melhorQuando: 'maior', formatar: fmt(0) },
    { key: 'top_speed_kmh', label: 'Top speed (km/h)', melhorQuando: 'maior', formatar: fmt(1) },
    { key: 'player_load', label: 'Player load', melhorQuando: 'maior', formatar: fmt(1) },
    { key: 'minutagem_efetiva', label: 'Minutagem', melhorQuando: 'maior', formatar: fmt(0) },
  ],
  numeros: [
    { key: 'jogos', label: 'Jogos', melhorQuando: 'maior', formatar: fmt(0) },
    { key: 'minutos', label: 'Minutos', melhorQuando: 'maior', formatar: fmt(0) },
    { key: 'titularidades', label: 'Titularidades', melhorQuando: 'maior', formatar: fmt(0) },
    { key: 'gols', label: 'Gols', melhorQuando: 'maior', formatar: fmt(0) },
    { key: 'assistencias', label: 'Assistências', melhorQuando: 'maior', formatar: fmt(0) },
    { key: 'cartoes_amarelos', label: 'Cartões amarelos', melhorQuando: 'menor', formatar: fmt(0) },
    { key: 'cartoes_vermelhos', label: 'Cartões vermelhos', melhorQuando: 'menor', formatar: fmt(0) },
    { key: 'sj_cm', label: 'SJ (cm)', melhorQuando: 'maior', formatar: fmt(1) },
    { key: 'cmj_cm', label: 'CMJ (cm)', melhorQuando: 'maior', formatar: fmt(1) },
    { key: 'velocidade_30m', label: 'Velocidade 30m (s)', melhorQuando: 'menor', formatar: fmt(2) },
    { key: 'cmj_potencia_w_kg', label: 'Potência CMJ (W/kg)', melhorQuando: 'maior', formatar: fmt(1) },
  ],
}
