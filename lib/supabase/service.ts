import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

/**
 * Client com a service role key — ignora RLS. Uso restrito a rotas públicas
 * sem sessão de usuário (ex: tela de TV, links de QEP enviados aos atletas).
 */
export function createServiceClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}
