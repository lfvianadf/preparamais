'use server'

import { createClient } from '@/lib/supabase/server'
import { cargaSchema } from '@/lib/validations/carga'
import { revalidatePath } from 'next/cache'

export async function criarSessao(data: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: usuario } = await supabase
    .from('usuarios')
    .select('clube_id')
    .eq('id', user!.id)
    .single()

  if (!usuario) return { error: 'Usuário sem clube vinculado.' }

  const { data: sessao, error } = await supabase
    .from('sessoes_treino')
    .insert({ data, tipo: 'Treino', clube_id: usuario.clube_id })
    .select()
    .single()

  if (error) return { error: error.message }
  revalidatePath('/carga')
  return { success: true, sessao }
}

export async function salvarCargas(rows: unknown[]) {
  const parsed = rows.map((row) => cargaSchema.safeParse(row))
  const invalid = parsed.find((p) => !p.success)
  if (invalid) return { error: 'Dados inválidos.' }

  const sessaoId = (parsed[0]?.data as { sessao_id: string } | undefined)?.sessao_id
  const supabase = createClient()

  if (sessaoId) {
    await supabase.from('cargas_diarias').delete().eq('sessao_id', sessaoId)
  }

  if (parsed.length > 0) {
    const { error } = await supabase
      .from('cargas_diarias')
      .insert(parsed.map((p) => p.data!))

    if (error) return { error: error.message }
  }

  revalidatePath('/carga')
  return { success: true }
}
