'use server'

import { createClient } from '@/lib/supabase/server'
import { atletaSchema } from '@/lib/validations/atleta'
import { revalidatePath, revalidateTag } from 'next/cache'

export async function createAtleta(formData: unknown) {
  const parsed = atletaSchema.safeParse(formData)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: usuario } = await supabase
    .from('usuarios')
    .select('clube_id')
    .eq('id', user!.id)
    .single()

  if (!usuario) return { error: 'Usuário sem clube vinculado.' }

  const { error } = await supabase.from('atletas').insert({
    ...parsed.data,
    foto_url: parsed.data.foto_url || null,
    clube_id: usuario.clube_id,
  })

  if (error) return { error: error.message }
  revalidateTag('atletas')
  revalidatePath('/elenco')
  return { success: true }
}

const BUCKET_FOTOS = 'ABC'
const EXTENSOES_FOTO = ['jpg', 'jpeg', 'png', 'webp']

function semAcento(valor: string) {
  return valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export async function sincronizarFotosAtletas() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: usuario } = await supabase
    .from('usuarios')
    .select('clube_id')
    .eq('id', user!.id)
    .single()

  if (!usuario) return { error: 'Usuário sem clube vinculado.' }

  const { data: atletas } = await supabase
    .from('atletas')
    .select('id, nome_profissional')
    .eq('clube_id', usuario.clube_id)

  if (!atletas || atletas.length === 0) return { error: 'Nenhum atleta encontrado.' }

  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET_FOTOS}/`
  let atualizados = 0
  const naoEncontrados: string[] = []

  for (const atleta of atletas) {
    const nomes = Array.from(new Set([atleta.nome_profissional, semAcento(atleta.nome_profissional)]))
    const candidatos = nomes.flatMap((nome) => EXTENSOES_FOTO.map((ext) => `${nome}.${ext}`))

    let encontrado: string | null = null
    for (const candidato of candidatos) {
      const url = base + encodeURIComponent(candidato)
      try {
        const resposta = await fetch(url, { method: 'HEAD' })
        if (resposta.ok) {
          encontrado = url
          break
        }
      } catch {
        // tenta o próximo candidato
      }
    }

    if (encontrado) {
      await supabase.from('atletas').update({ foto_url: encontrado }).eq('id', atleta.id)
      atualizados++
    } else {
      naoEncontrados.push(atleta.nome_profissional)
    }
  }

  revalidateTag('atletas')
  revalidatePath('/elenco')
  return { success: true, atualizados, naoEncontrados }
}
