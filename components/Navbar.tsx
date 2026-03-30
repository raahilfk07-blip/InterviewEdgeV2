'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { Menu, X } from 'lucide-react'
import { hasCV } from '@/lib/cv-store'
import { useUser } from '@/hooks/useUser'

export function Navbar() {
  const pathname = usePathname()
  const [cvUploaded, setCVUploaded] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, loading, signOut } = useUser()

  useEffect(() => {
    setCVUploaded(hasCV())
    setMobileOpen(false)
  }, [pathname])

  return (
    <nav className="fixed left-0 right-0 top-0 z-50 border-b-2 border-foreground/10 bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex flex-shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-foreground bg-accent text-xs font-black text-white shadow-pop">
            AI
          </span>
          <span className="font-heading text-lg font-bold text-foreground">InterviewEdge</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-1">
          <NavLink href="/interview" active={pathname.startsWith('/interview')} hoverClass="hover:bg-accent/15">Practice</NavLink>
          <NavLink href="/mock" active={pathname.startsWith('/mock')} hoverClass="hover:bg-secondary/20">Mock Interview</NavLink>
          <Link
            href="/cv"
            className={clsx(
              'relative rounded-full px-4 py-1.5 text-sm transition',
              pathname.startsWith('/cv') ? 'bg-accent text-white shadow-pop-active' : 'text-foreground/70 hover:bg-tertiary/20 hover:text-foreground'
            )}
          >
            My CV
            {cvUploaded && (
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-tertiary" />
            )}
          </Link>
          <NavLink href="/dashboard" active={pathname.startsWith('/dashboard')} hoverClass="hover:bg-quaternary/20">Progress</NavLink>
          {!loading && (
            user ? (
              <div className="ml-2 flex items-center gap-2">
                <span className="hidden max-w-[120px] truncate text-xs text-muted-fg sm:block">{user.email}</span>
                <button
                  onClick={signOut}
                  className="btn-pop rounded-full border-2 border-foreground bg-transparent px-3 py-1.5 text-xs font-semibold text-foreground shadow-pop hover:bg-tertiary"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="btn-pop ml-2 rounded-full border-2 border-foreground bg-accent px-4 py-1.5 text-sm font-heading font-bold text-white shadow-pop"
              >
                Sign In
              </Link>
            )
          )}
        </div>

        {/* Mobile: auth + hamburger */}
        <div className="flex items-center gap-2 sm:hidden">
          {!loading && !user && (
            <Link href="/auth/login" className="btn-pop rounded-full border-2 border-foreground bg-accent px-3 py-1.5 text-xs font-heading font-bold text-white shadow-pop">
              Sign In
            </Link>
          )}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full border-2 border-foreground bg-card p-1.5 text-foreground shadow-pop"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="animate-slide-up border-t-2 border-border bg-background px-4 py-3 sm:hidden">
          <div className="flex flex-col gap-1">
            <MobileNavLink href="/interview" active={pathname.startsWith('/interview')} onClick={() => setMobileOpen(false)}>Practice</MobileNavLink>
            <MobileNavLink href="/mock" active={pathname.startsWith('/mock')} onClick={() => setMobileOpen(false)}>Mock Interview</MobileNavLink>
            <Link
              href="/cv"
              onClick={() => setMobileOpen(false)}
              className={clsx(
                'relative flex items-center gap-2 rounded-full px-3 py-2 text-sm transition',
                pathname.startsWith('/cv') ? 'bg-accent font-semibold text-white shadow-pop-active' : 'text-foreground/70 hover:bg-tertiary/20 hover:text-foreground'
              )}
            >
              My CV
              {cvUploaded && <span className="h-1.5 w-1.5 rounded-full bg-tertiary" />}
            </Link>
            <MobileNavLink href="/dashboard" active={pathname.startsWith('/dashboard')} onClick={() => setMobileOpen(false)}>Progress</MobileNavLink>
            {!loading && user && (
              <button
                onClick={() => { signOut(); setMobileOpen(false) }}
                className="mt-2 rounded-full border-2 border-foreground px-3 py-2 text-left text-sm text-foreground"
              >
                Sign Out ({user.email})
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

function NavLink({ href, active, children, hoverClass }: { href: string; active: boolean; children: React.ReactNode; hoverClass?: string }) {
  return (
    <Link
      href={href}
      className={clsx(
        'rounded-full px-4 py-1.5 text-sm transition',
        active ? 'bg-accent text-white font-semibold shadow-pop-active' : clsx('text-foreground/70 hover:text-foreground hover:bg-muted', hoverClass)
      )}
    >
      {children}
    </Link>
  )
}

function MobileNavLink({ href, active, children, onClick }: { href: string; active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={clsx(
        'rounded-full px-3 py-2 text-sm transition',
        active ? 'bg-accent font-semibold text-white shadow-pop-active' : 'text-foreground/70 hover:bg-muted hover:text-foreground'
      )}
    >
      {children}
    </Link>
  )
}
