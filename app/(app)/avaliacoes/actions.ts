'use server'

import { createClient } from '@/lib/supabase/server'
import { avaliacaoSchema } from '@/lib/validations/avaliacao'
import { revalidatePath } from 'next/cache'

export async function createAvaliacao(formData: unknown) {
  const parsed = avaliacaoSchema.safeParse(formData)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const supabase = createClient()
  const { error } = await supabase.from('avaliacoes_fisicas').insert(parsed.data)

  if (error) return { error: error.message }
  revalidatePath('/avaliacoes')
  return { success: true }
}
