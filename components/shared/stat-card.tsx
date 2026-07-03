import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: string | number
  delta?: string
  className?: string
}

export function StatCard({ label, value, delta, className }: StatCardProps) {
  return (
    <div className={cn('bg-white border border-brand-300 rounded-lg p-6', className)}>
      <p className="text-[11px] font-medium uppercase tracking-wide text-brand-500">{label}</p>
      <p className="mt-2 text-[32px] font-bold leading-none tracking-tight tabular-nums text-brand-950">
        {value}
      </p>
      {delta && <p className="mt-2 text-xs text-brand-500">{delta}</p>}
    </div>
  )
}
