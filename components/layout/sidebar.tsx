'use client'

import {
  LayoutDashboard,
  Users,
  Activity,
  ClipboardList,
  Satellite,
  Trophy,
  ClipboardCheck,
  GitCompareArrows,
  Settings,
} from 'lucide-react'
import { NavItem } from './nav-item'

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/elenco', label: 'Elenco', icon: Users },
  { href: '/elenco/comparar', label: 'Comparar atletas', icon: GitCompareArrows },
  { href: '/carga', label: 'Carga', icon: Activity },
  { href: '/qep', label: 'Questionários', icon: ClipboardList },
  { href: '/gps', label: 'GPS', icon: Satellite },
  { href: '/minutagem', label: 'Minutagem', icon: Trophy },
  { href: '/avaliacoes', label: 'Avaliações', icon: ClipboardCheck },
  { href: '/configuracoes', label: 'Configurações', icon: Settings },
]

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-[240px] flex-col bg-brand-900 text-white md:flex">
      <div className="flex h-16 items-center px-6 text-lg font-bold tracking-tight">
        Prepara+
      </div>
      <nav className="flex flex-col gap-1 px-3">
        {links.map((link) => (
          <NavItem key={link.href} {...link} allHrefs={links.map((l) => l.href)} />
        ))}
      </nav>
    </aside>
  )
}
