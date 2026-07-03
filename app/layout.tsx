import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Prepara+',
  description: 'Plataforma de preparação física e desempenho',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-brand-50 font-sans text-brand-950">
        {children}
      </body>
    </html>
  )
}
