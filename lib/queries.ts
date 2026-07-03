import { unstable_cache } from 'next/cache'
import { createServiceClient } from '@/lib/supabase/service'

// ─── Atletas (tem clube_id) ────────────────────────────────────────────────

export const getAtletas = unstable_cache(
  async (clubeId: string) => {
    const supabase = createServiceClient()
    const { data } = await supabase
      .from('atletas')
      .select('*')
      .eq('clube_id', clubeId)
      .order('nome_profissional')
    return data ?? []
  },
  ['atletas'],
  { tags: ['atletas'] }
)

export const getAtletasAtivos = unstable_cache(
  async (clubeId: string) => {
    const supabase = createServiceClient()
    const { data } = await supabase
      .from('atletas')
      .select('*')
      .eq('clube_id', clubeId)
      .eq('ativo', true)
      .order('nome_profissional')
    return data ?? []
  },
  ['atletas-ativos'],
  { tags: ['atletas'] }
)

// ─── Partidas (tem clube_id) ───────────────────────────────────────────────

export const getPartidas = unstable_cache(
  async (clubeId: string) => {
    const supabase = createServiceClient()
    const { data } = await supabase
      .from('partidas')
      .select('*')
      .eq('clube_id', clubeId)
      .order('data', { ascending: false })
    return data ?? []
  },
  ['partidas'],
  { tags: ['partidas'] }
)

// ─── Usuário (role + clube_id) ─────────────────────────────────────────────

export const getUsuario = unstable_cache(
  async (userId: string) => {
    const supabase = createServiceClient()
    const { data } = await supabase
      .from('usuarios')
      .select('clube_id, role')
      .eq('id', userId)
      .single()
    return data
  },
  ['usuario'],
  { tags: ['usuario'] }
)
