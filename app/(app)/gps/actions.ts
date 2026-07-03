'use server'

import { createClient } from '@/lib/supabase/server'
import { gpsSchema } from '@/lib/validations/gps'
import { revalidatePath } from 'next/cache'

export async function upsertGps(formData: unknown) {
  const parsed = gpsSchema.safeParse(formData)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const supabase = createClient()

  await supabase
    .from('gps_dados')
    .delete()
    .eq('atleta_id', parsed.data.atleta_id)
    .eq('sessao_id', parsed.data.sessao_id)

  const { error } = await supabase.from('gps_dados').insert(parsed.data)

  if (error) return { error: error.message }
  revalidatePath('/gps')
  return { success: true }
}
