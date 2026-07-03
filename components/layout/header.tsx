interface HeaderProps {
  userName: string
  clubName: string
}

export function Header({ userName, clubName }: HeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-brand-200 bg-white px-6">
      <div />
      <div className="text-right">
        <p className="text-sm font-medium text-brand-950">{userName}</p>
        <p className="text-xs text-brand-500">{clubName}</p>
      </div>
    </header>
  )
}
