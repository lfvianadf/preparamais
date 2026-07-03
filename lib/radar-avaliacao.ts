import type { Database } from '@/types/database.types'

type Avaliacao = Database['public']['Tables']['avaliacoes_fisicas']['Row']

export const DIMENSOES_RADAR = ['Força', 'Velocidade', 'Potência', 'Resistência', 'Agilidade', 'Equilíbrio'] as const

function media(valores: (number | null)[]): number | null {
  const validos = valores.filter((v): v is number => v !== null)
  if (validos.length === 0) return null
  return validos.reduce((acc, v) => acc + v, 0) / validos.length
}

export function forcaRaw(a: Avaliacao) {
  return media([a.forca_ext_e_kg, a.forca_ext_d_kg, a.forca_flex_e_kg, a.forca_flex_d_kg])
}
export function velocidadeRaw(a: Avaliacao) {
  return a.velocidade_30m
}
export function potenciaRaw(a: Avaliacao) {
  return a.cmj_potencia_w_kg
}
export function resistenciaRaw(a: Avaliacao) {
  return a.t_car
}
export function agilidadeRaw(a: Avaliacao) {
  return a.agility_505
}
export function equilibrioRaw(a: Avaliacao) {
  return media([a.assimetria_quad_pct, a.assimetria_post_pct, a.assimetria_adu_pct])
}

export interface ElencoStats {
  forcaMax: number
  potenciaMax: number
  velocidadeMin: number
  velocidadeMax: number
  resistenciaMin: number
  resistenciaMax: number
  agilidadeMin: number
  agilidadeMax: number
  equilibrioMin: number
  equilibrioMax: number
}

function minMax(valores: (number | null)[]): [number, number] {
  const validos = valores.filter((v): v is number => v !== null)
  if (validos.length === 0) return [0, 0]
  return [Math.min(...validos), Math.max(...validos)]
}

export function computeElencoStats(avaliacoes: Avaliacao[]): ElencoStats {
  const [, forcaMax] = minMax(avaliacoes.map(forcaRaw))
  const [, potenciaMax] = minMax(avaliacoes.map(potenciaRaw))
  const [velocidadeMin, velocidadeMax] = minMax(avaliacoes.map(velocidadeRaw))
  const [resistenciaMin, resistenciaMax] = minMax(avaliacoes.map(resistenciaRaw))
  const [agilidadeMin, agilidadeMax] = minMax(avaliacoes.map(agilidadeRaw))
  const [equilibrioMin, equilibrioMax] = minMax(avaliacoes.map(equilibrioRaw))
  return {
    forcaMax,
    potenciaMax,
    velocidadeMin,
    velocidadeMax,
    resistenciaMin,
    resistenciaMax,
    agilidadeMin,
    agilidadeMax,
    equilibrioMin,
    equilibrioMax,
  }
}

function clamp(v: number) {
  return Math.max(0, Math.min(100, v))
}

function escalaDireta(raw: number | null, max: number) {
  if (raw === null || max === 0) return 0
  return clamp((raw / max) * 100)
}

function escalaInversa(raw: number | null, min: number, max: number) {
  if (raw === null) return 0
  if (max === min) return 100
  return clamp(((max - raw) / (max - min)) * 100)
}

export function computeRadarData(avaliacao: Avaliacao, stats: ElencoStats) {
  return [
    { dimensao: 'Força', valor: escalaDireta(forcaRaw(avaliacao), stats.forcaMax) },
    { dimensao: 'Velocidade', valor: escalaInversa(velocidadeRaw(avaliacao), stats.velocidadeMin, stats.velocidadeMax) },
    { dimensao: 'Potência', valor: escalaDireta(potenciaRaw(avaliacao), stats.potenciaMax) },
    { dimensao: 'Resistência', valor: escalaInversa(resistenciaRaw(avaliacao), stats.resistenciaMin, stats.resistenciaMax) },
    { dimensao: 'Agilidade', valor: escalaInversa(agilidadeRaw(avaliacao), stats.agilidadeMin, stats.agilidadeMax) },
    { dimensao: 'Equilíbrio', valor: escalaInversa(equilibrioRaw(avaliacao), stats.equilibrioMin, stats.equilibrioMax) },
  ]
}
