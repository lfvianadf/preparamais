interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex items-center justify-between border-b border-brand-200 pb-4">
      <div>
        <h1 className="text-xl font-semibold text-brand-950">{title}</h1>
        {subtitle && <p className="text-sm text-brand-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  )
}
