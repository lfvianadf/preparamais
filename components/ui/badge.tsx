import * as React from 'react'
import { cn } from '@/lib/utils'

function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-brand-300 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-brand-700',
        className
      )}
      {...props}
    />
  )
}

export { Badge }
