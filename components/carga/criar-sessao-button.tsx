'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { criarSessao } from '@/app/(app)/carga/actions'
import { Button } from '@/components/ui/button'

export function CriarSessaoButton({ data }: { data: string }) {
  const router = useRouter()
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCriar() {
    setIsCreating(true)
    setError(null)
    const result = await criarSessao(data)
    setIsCreating(false)
    if (result?.error) {
      setError(result.error)
      return
    }
    router.refresh()
  }

  return (
    <div>
      <Button onClick={handleCriar} disabled={isCreating}>
        {isCreating ? 'Criando...' : 'Criar sessão'}
      </Button>
      {error && <p className="mt-2 text-xs text-brand-700">{error}</p>}
    </div>
  )
}
