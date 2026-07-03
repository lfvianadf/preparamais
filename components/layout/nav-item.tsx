'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItemProps {
  href: string
  label: string
  icon: LucideIcon
  allHrefs?: string[]
}

export function NavItem({ href, label, icon: Icon, allHrefs = [] }: NavItemProps) {
  const pathname = usePathname()
  const correspondencias = allHrefs.filter((h) => pathname === h || pathname.startsWith(`${h}/`))
  const maisEspecifico = correspondencias.sort((a, b) => b.length - a.length)[0]
  const isActive = (pathname === href || pathname.startsWith(`${href}/`)) && (!maisEspecifico || maisEspecifico === href)

  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 rounded-md px-3 py-2 text-sm border-l-2 border-transparent text-brand-300 hover:text-white hover:bg-brand-800',
        isActive && 'text-white bg-brand-800 border-l-2 border-white'
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={1.5} />
      {label}
    </Link>
  )
}
