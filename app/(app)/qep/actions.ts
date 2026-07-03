'use server'

import { createClient } from '@/lib/supabase/server'
import { qepSchema } from '@/lib/validations/qep'
import { format } from 'date-fns'
import { revalidatePath } from 'next/cache'

export async function upsertQep(formData: unknown) {
  const parsed = qepSchema.safeParse(formData)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: atleta } = await supabase
    .from('atletas')
    .select('id')
    .eq('usuario_id', user!.id)
    .single()

  if (!atleta) return { error: 'Usuário não está vinculado a um atleta.' }

  const data = format(new Date(), 'yyyy-MM-dd')

  const { error } = await supabase.from('qep_respostas').upsert(
    {
      ...parsed.data,
      regiao_dor: parsed.data.regiao_dor || null,
      intensidade_dor: parsed.data.intensidade_dor ?? null,
      atleta_id: atleta.id,
      data,
    },
    { onConflict: 'atleta_id,data,tipo' }
  )

  if (error) return { error: error.message }
  revalidatePath('/qep')
  return { success: true }
}
