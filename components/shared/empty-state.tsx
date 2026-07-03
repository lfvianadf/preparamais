import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  subtitle?: string
  action?: React.ReactNode
}

export function EmptyState({ icon: Icon, title, subtitle, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <Icon className="h-10 w-10 text-brand-300" strokeWidth={1.5} />
      <p className="text-sm font-medium text-brand-950">{title}</p>
      {subtitle && <p className="text-sm text-brand-500">{subtitle}</p>}
      {action}
    </div>
  )
}
