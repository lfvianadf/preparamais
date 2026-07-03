export type PolaridadeQep = 'positiva' | 'negativa'

/**
 * 0-2: extremo "ruim" da escala · 3: neutro · 4-5: extremo "bom" da escala.
 * Para métricas positivas (sono, humor, recuperação) bom = valor alto.
 * Para métricas negativas (fadiga, dor, estresse) bom = valor baixo.
 */
export function corClasseQep(valor: number, polaridade: PolaridadeQep) {
  if (valor === 3) return 'bg-yellow-100 text-yellow-800'

  const valorAlto = valor >= 4
  const bom = polaridade === 'positiva' ? valorAlto : !valorAlto

  return bom ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
}
