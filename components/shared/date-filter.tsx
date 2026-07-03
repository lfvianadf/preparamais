'use client'

import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'

export function DateFilter({ data, basePath }: { data: string; basePath: string }) {
  const router = useRouter()

  return (
    <Input
      type="date"
      value={data}
      onChange={(e) => router.push(`${basePath}?data=${e.target.value}`)}
      className="w-44"
    />
  )
}
