'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidateTag } from 'next/cache'
import { partidaSchema, estatisticaPartidaSchema } from '@/lib/validations/partida'

export async function criarPartida(formData: unknown) {
  const parsed = partidaSchema.safeParse(formData)
  if (!parsed.success) return { error: 'Dados inválidos.' }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: usuario } = await supabase
    .from('usuarios')
    .select('clube_id')
    .eq('id', user!.id)
    .single()

  if (!usuario) return { error: 'Usuário sem clube vinculado.' }

  const { gols_marcados, gols_sofridos } = parsed.data
  const resultado = gols_marcados > gols_sofridos ? 'Vitória' : gols_marcados < gols_sofridos ? 'Derrota' : 'Empate'

  const { error } = await supabase.from('partidas').insert({
    ...parsed.data,
    campeonato: parsed.data.campeonato || null,
    resultado,
    clube_id: usuario.clube_id,
  })

  if (error) return { error: error.message }
  revalidateTag('partidas')
  return { success: true }
}

export async function editarPartida(id: string, formData: unknown) {
  const parsed = partidaSchema.safeParse(formData)
  if (!parsed.success) return { error: 'Dados inválidos.' }

  const supabase = createClient()
  const { gols_marcados, gols_sofridos } = parsed.data
  const resultado = gols_marcados > gols_sofridos ? 'Vitória' : gols_marcados < gols_sofridos ? 'Derrota' : 'Empate'

  const { error } = await supabase.from('partidas').update({
    ...parsed.data,
    campeonato: parsed.data.campeonato || null,
    resultado,
  }).eq('id', id)

  if (error) return { error: error.message }
  revalidateTag('partidas')
  return { success: true }
}

export async function deletarPartida(id: string) {
  const supabase = createClient()
  await supabase.from('estatisticas_atleta_partida').delete().eq('partida_id', id)
  const { error } = await supabase.from('partidas').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidateTag('partidas')
  return { success: true }
}

export async function salvarEstatisticasPartida(partidaId: string, rows: unknown[]) {
  const parsed = rows.map((row) => estatisticaPartidaSchema.safeParse(row))
  const invalid = parsed.find((p) => !p.success)
  if (invalid) return { error: 'Dados inválidos.' }

  const supabase = createClient()
  await supabase.from('estatisticas_atleta_partida').delete().eq('partida_id', partidaId)

  if (parsed.length > 0) {
    const { error } = await supabase.from('estatisticas_atleta_partida').insert(parsed.map((p) => p.data!))
    if (error) return { error: error.message }
  }

  revalidateTag('partidas')
  return { success: true }
}
