'use client'

import { useState } from 'react'
import { Link2, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CopiarLinkButton({ path, label }: { path: string; label: string }) {
  const [copiado, setCopiado] = useState(false)

  async function copiar() {
    const url = `${window.location.origin}${path}`
    await navigator.clipboard.writeText(url)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 1500)
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className={cn(
        'inline-flex items-center gap-1 rounded-md border border-brand-300 px-2 py-1 text-[11px] font-medium text-brand-700 hover:bg-brand-100',
        copiado && 'border-brand-950 text-brand-950'
      )}
    >
      {copiado ? <Check className="h-3 w-3" /> : <Link2 className="h-3 w-3" />}
      {copiado ? 'Copiado' : label}
    </button>
  )
}
