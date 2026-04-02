import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Outfit } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/Navbar'
import { BRAND_NAME, BRAND_TAGLINE } from '@/lib/brand'

const bodyFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

const headingFont = Outfit({
  subsets: ['latin'],
  variable: '--font-heading',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: `${BRAND_NAME} - AI Mock Interview Coaching`,
  description: BRAND_TAGLINE,
  keywords: 'finance interview, IB interview prep, investment banking, HireVue practice, LBO, DCF',
  applicationName: BRAND_NAME,
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png' },
      { url: '/icon.png', type: 'image/png', sizes: '280x280' },
    ],
    shortcut: '/favicon.png',
    apple: [{ url: '/apple-touch-icon.png', type: 'image/png', sizes: '280x280' }],
  },
  openGraph: {
    title: BRAND_NAME,
    description: BRAND_TAGLINE,
    siteName: BRAND_NAME,
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${bodyFont.variable} ${headingFont.variable} min-h-screen bg-background text-foreground antialiased`}
        suppressHydrationWarning
      >
        <Navbar />
        <main className="pt-16">{children}</main>
      </body>
    </html>
  )
}
