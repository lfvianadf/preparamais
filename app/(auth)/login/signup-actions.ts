'use server'

import { createClient } from '@/lib/supabase/server'
import { signupSchema } from '@/lib/validations/auth'
import { slugify } from '@/lib/utils'
import { redirect } from 'next/navigation'

export async function signup(formData: unknown) {
  const parsed = signupSchema.safeParse(formData)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const supabase = createClient()

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.senha,
  })

  if (authError) return { error: authError.message }
  if (!authData.user) return { error: 'Não foi possível criar a conta.' }

  const slug = `${slugify(parsed.data.nomeClube)}-${authData.user.id.slice(0, 8)}`

  const { data: clube, error: clubeError } = await supabase
    .from('clubes')
    .insert({ nome: parsed.data.nomeClube, slug })
    .select()
    .single()

  if (clubeError) return { error: clubeError.message }

  const { error: usuarioError } = await supabase.from('usuarios').insert({
    id: authData.user.id,
    clube_id: clube.id,
    nome: parsed.data.nome,
    email: parsed.data.email,
    role: 'admin',
  })

  if (usuarioError) return { error: usuarioError.message }

  redirect('/dashboard')
}
