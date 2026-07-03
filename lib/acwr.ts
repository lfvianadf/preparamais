export interface AcwrResult {
  cargaSemana: number
  acwr: number
  monotonia: number
}

/**
 * Recebe as cargas diárias dos últimos 28 dias (ordenadas da mais antiga para a mais recente,
 * um valor por dia, 0 nos dias sem sessão) e calcula ACWR (agudo:crônico) e monotonia
 * da semana atual (últimos 7 dias).
 */
export function computeAcwr(ultimos28Dias: number[]): AcwrResult {
  const semanaAtual = ultimos28Dias.slice(-7)
  const cargaSemana = semanaAtual.reduce((acc, v) => acc + v, 0)
  const cargaCronica = ultimos28Dias.reduce((acc, v) => acc + v, 0) / 4

  const acwr = cargaCronica > 0 ? cargaSemana / cargaCronica : 0

  const media = cargaSemana / 7
  const variancia =
    semanaAtual.reduce((acc, v) => acc + (v - media) ** 2, 0) / semanaAtual.length
  const desvio = Math.sqrt(variancia)
  const monotonia = desvio > 0 ? media / desvio : 0

  return { cargaSemana, acwr, monotonia }
}
