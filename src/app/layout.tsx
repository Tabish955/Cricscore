import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Header, Footer } from '@/components/Header'
import { QueryProvider } from '@/components/QueryProvider'
import { SampleModeBanner } from '@/components/SampleModeBanner'

export const metadata: Metadata = {
  title: {
    default: 'Cricline: Cricket scores, clearly',
    template: '%s · Cricline',
  },
  description:
    'Live, recent and upcoming cricket matches with full scorecards, fixtures, tables and squads. Follow every session, innings and result.',
}

export const viewport: Viewport = {
  themeColor: '#12263f',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-[100svh] bg-paper font-sans antialiased">
        <a href="#main" className="skip-link">Skip to main content</a>
        <SampleModeBanner />
        <QueryProvider>
          <Header />
          <main id="main" className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
          <Footer />
        </QueryProvider>
      </body>
    </html>
  )
}
