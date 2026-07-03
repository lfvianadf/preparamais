'use server'

import { format } from 'date-fns'
import { createServiceClient } from '@/lib/supabase/service'
import { qepPublicoSchema } from '@/lib/validations/qep-publico'

export async function enviarQepPublico(formData: unknown) {
  const parsed = qepPublicoSchema.safeParse(formData)
  if (!parsed.success) return { error: 'Dados inválidos.' }

  const supabase = createServiceClient()
  const data = format(new Date(), 'yyyy-MM-dd')

  const { error } = await supabase.from('qep_respostas').upsert(
    {
      ...parsed.data,
      regiao_dor: parsed.data.regiao_dor || null,
      intensidade_dor: parsed.data.intensidade_dor ?? null,
      data,
    },
    { onConflict: 'atleta_id,data,tipo' }
  )

  if (error) return { error: error.message }
  return { success: true }
}
