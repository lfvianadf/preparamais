export interface AcwrResult {
  cargaSemana: number
  cargaCronica: number
  acwr: number
  media: number
  desvio: number
  monotonia: number
  strain: number
}

/**
 * Fórmula oficial (Sandro Matos / ABC):
 *   UA diária      = Tempo × PSE
 *   Carga Semanal  = Soma das UAs da semana (seg–dom)
 *   Carga Média    = Carga Semanal / 7
 *   Desvio Padrão  = DESVPAD das UAs diárias (população)
 *   Monotonia      = Carga Média / Desvio Padrão
 *   Strain         = Carga Semanal × Monotonia
 *   Carga Aguda    = Carga Semanal atual
 *   Carga Crônica  = Média das 4 semanas ANTERIORES (não inclui a semana atual)
 *   ACWR           = Carga Aguda / Carga Crônica
 *   Sweet spot     = 0.8 – 1.3
 *
 * Recebe 35 valores diários ordenados do mais antigo (índice 0) ao mais recente (índice 34).
 * Dias sem sessão devem ser 0. Índices 0–6 = semana 1, ..., 28–34 = semana atual.
 */
export function computeAcwr(ultimos35Dias: number[]): AcwrResult {
  const semanaAtual = ultimos35Dias.slice(28)         // 7 dias mais recentes
  const semanas4Anteriores = [
    ultimos35Dias.slice(0, 7),    // semana 1 (mais antiga)
    ultimos35Dias.slice(7, 14),   // semana 2
    ultimos35Dias.slice(14, 21),  // semana 3
    ultimos35Dias.slice(21, 28),  // semana 4
  ]

  const cargaSemana = semanaAtual.reduce((acc, v) => acc + v, 0)
  const cargaCronica =
    semanas4Anteriores.reduce((acc, s) => acc + s.reduce((a, v) => a + v, 0), 0) / 4

  const acwr = cargaCronica > 0 ? cargaSemana / cargaCronica : 0

  const media = cargaSemana / 7
  const variancia = semanaAtual.reduce((acc, v) => acc + (v - media) ** 2, 0) / 7
  const desvio = Math.sqrt(variancia)
  const monotonia = desvio > 0 ? media / desvio : 0
  const strain = cargaSemana * monotonia

  return { cargaSemana, cargaCronica, acwr, media, desvio, monotonia, strain }
}

/** Faixas de risco */
export function classificarAcwr(acwr: number): 'destreino' | 'ideal' | 'sobrecarga' {
  if (acwr < 0.8) return 'destreino'
  if (acwr <= 1.3) return 'ideal'
  return 'sobrecarga'
}
