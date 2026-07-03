'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

const CACHE_NAME = 'fotos-atletas-v1'
const memoria = new Map<string, string>()

async function resolverUrlCacheada(url: string): Promise<string> {
  if (memoria.has(url)) return memoria.get(url)!

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(CACHE_NAME)
      const existente = await cache.match(url)
      const resposta = existente ?? (await fetch(url))

      if (resposta.ok) {
        if (!existente) await cache.put(url, resposta.clone())
        const blob = await resposta.blob()
        const objectUrl = URL.createObjectURL(blob)
        memoria.set(url, objectUrl)
        return objectUrl
      }
    } catch {
      // Cache API indisponível (ex: contexto não seguro) — usa a url direto
    }
  }

  memoria.set(url, url)
  return url
}

/**
 * <img> com cache local: na primeira chamada busca a url e guarda o blob na
 * Cache Storage do navegador (já que o bucket do Supabase Storage responde
 * com cache-control: no-cache). Chamadas seguintes reaproveitam o blob.
 */
export function CachedImg({
  src,
  alt,
  className,
}: {
  src: string
  alt: string
  className?: string
}) {
  const [resolvedSrc, setResolvedSrc] = useState<string | null>(memoria.get(src) ?? null)

  useEffect(() => {
    let ativo = true
    setResolvedSrc(memoria.get(src) ?? null)
    resolverUrlCacheada(src).then((url) => {
      if (ativo) setResolvedSrc(url)
    })
    return () => {
      ativo = false
    }
  }, [src])

  if (!resolvedSrc) {
    return <div className={cn('animate-pulse bg-brand-200', className)} />
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={resolvedSrc} alt={alt} className={className} />
}
