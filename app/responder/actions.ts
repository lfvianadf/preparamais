'use server'

import { format } from 'date-fns'
import { createServiceClient } from '@/lib/supabase/service'
import { qepPublicoSchema } from '@/lib/validations/qep-publico'

export async function enviarQepPublico(formData: unknown) {
  const parsed = qepPublicoSchema.safeParse(formData)
  if (!parsed.success) return { error: 'Dados inválidos.' }

  const supabase = createServiceClient()
  const data = format(new Date(), 'yyyy-MM-dd')

  const { tipo, atleta_id, fadiga, qualidade_sono, dor_muscular_geral, nivel_estresse, humor } = parsed.data
  const recuperacao = parsed.data.recuperacao ?? null
  const regiao_dor = parsed.data.tipo === 'pre' ? (parsed.data.regiao_dor || null) : null
  const intensidade_dor = parsed.data.tipo === 'pre' ? (parsed.data.intensidade_dor ?? null) : null

  const { error } = await supabase.from('qep_respostas').upsert(
    { atleta_id, tipo, fadiga, qualidade_sono, dor_muscular_geral, nivel_estresse, humor, recuperacao, regiao_dor, intensidade_dor, data },
    { onConflict: 'atleta_id,data,tipo' }
  )

  if (error) return { error: error.message }
  return { success: true }
}
