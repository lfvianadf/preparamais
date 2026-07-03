import type { Posicao } from '@/types/database.types'

export const ORDEM_POSICOES: Posicao[] = [
  'Goleiro',
  'Lateral Direito',
  'Zagueiro',
  'Lateral Esquerdo',
  'Volante',
  'Meio-Campo',
  'Meia-Atacante',
  'Ponta Direita',
  'Ponta Esquerda',
  'Atacante',
  'Centroavante',
]

export function compararPosicao(a: Posicao, b: Posicao) {
  return ORDEM_POSICOES.indexOf(a) - ORDEM_POSICOES.indexOf(b)
}
