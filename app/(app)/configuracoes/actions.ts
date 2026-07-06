'use server'

import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const torneioSchema = z.object({
  nome: z.string().min(1),
  temporada: z.number().int().min(2000).max(2100),
})

async function getClube() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: usuario } = await supabase.from('usuarios').select('clube_id').eq('id', user!.id).single()
  return { supabase, clube_id: usuario?.clube_id ?? null }
}

export async function criarTorneio(formData: unknown) {
  const parsed = torneioSchema.safeParse(formData)
  if (!parsed.success) return { error: 'Dados inválidos.' }
  const { supabase, clube_id } = await getClube()
  if (!clube_id) return { error: 'Sem clube vinculado.' }
  const { error } = await supabase.from('torneios').insert({ ...parsed.data, clube_id })
  if (error) return { error: error.message }
  return { success: true }
}

export async function toggleTorneio(id: string, ativo: boolean) {
  const { supabase } = await getClube()
  const { error } = await supabase.from('torneios').update({ ativo }).eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}

export async function deletarTorneio(id: string) {
  const { supabase } = await getClube()
  const { error } = await supabase.from('torneios').delete().eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}

const configItemSchema = z.object({
  id: z.string().uuid().optional(),
  tipo: z.enum(['pre', 'pos']),
  campo: z.string().min(1),
  pergunta: z.string().min(1),
  opcoes: z.array(z.string()),
  ordem: z.number().int().min(0),
  ativo: z.boolean().optional().default(true),
})

export async function salvarConfigFormulario(formData: unknown) {
  const parsed = configItemSchema.safeParse(formData)
  if (!parsed.success) return { error: 'Dados inválidos.' }
  const { supabase, clube_id } = await getClube()
  if (!clube_id) return { error: 'Sem clube vinculado.' }
  const { id, ...rest } = parsed.data
  if (id) {
    const { error } = await supabase.from('config_formulario').update(rest).eq('id', id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase.from('config_formulario').upsert(
      { ...rest, clube_id },
      { onConflict: 'clube_id,tipo,campo' }
    )
    if (error) return { error: error.message }
  }
  return { success: true }
}

export async function deletarConfigFormulario(id: string) {
  const { supabase } = await getClube()
  const { error } = await supabase.from('config_formulario').delete().eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}
