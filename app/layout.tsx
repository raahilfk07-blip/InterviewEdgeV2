import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Outfit } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/Navbar'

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
  title: 'InterviewEdge — AI Finance Interview Simulator',
  description:
    'HireVue-style video interview practice with AI feedback on content, structure, delivery and eye contact. Built for IB, PE, AM, and HF recruiting.',
  keywords: 'finance interview, IB interview prep, investment banking, HireVue practice, LBO, DCF',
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
