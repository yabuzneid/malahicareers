import type { Metadata } from 'next'
import './globals.css'
import { LangProvider } from '@/lib/langContext'

export const metadata: Metadata = {
  title: 'Malahi Careers | وظائف ملاهي',
  description: 'Join the Malahi team | انضم إلى فريق ملاهي',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-white font-sans antialiased">
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  )
}
