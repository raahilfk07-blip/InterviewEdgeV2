'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { Menu, X } from 'lucide-react'
import { hasCV } from '@/lib/cv-store'
import { useUser } from '@/hooks/useUser'
import { BrandLogo } from '@/components/BrandLogo'
import { UserAvatar, userDisplayName } from '@/components/UserAvatar'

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
    <nav className="fixed left-0 right-0 top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8">
        <Link href="/" className="flex flex-shrink-0 items-center gap-2">
          <BrandLogo />
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 sm:flex">
          <NavLink href="/interview" active={pathname.startsWith('/interview')}>Practice</NavLink>
          <NavLink href="/mock" active={pathname.startsWith('/mock')}>Mock Interview</NavLink>
          <NavLink href="/cv" active={pathname.startsWith('/cv')}>
            <span className="flex items-center gap-1.5">
              My CV
              {cvUploaded && <span className="h-1.5 w-1.5 rounded-full bg-steel" />}
            </span>
          </NavLink>
          <NavLink href="/dashboard" active={pathname.startsWith('/dashboard')}>Progress</NavLink>
          {!loading && (
            user ? (
              <div className="ml-2 flex items-center gap-2">
                <UserAvatar user={user} size="sm" />
                <span className="hidden max-w-[140px] truncate text-xs font-medium text-foreground sm:block">
                  {userDisplayName(user)}
                </span>
                <button
                  onClick={signOut}
                  className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="ml-2 rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Sign In
              </Link>
            )
          )}
        </div>

        {/* Mobile: auth + hamburger */}
        <div className="flex items-center gap-2 sm:hidden">
          {!loading && user && (
            <div className="flex items-center gap-1.5 pr-1">
              <UserAvatar user={user} size="sm" />
              <span className="max-w-[72px] truncate text-xs font-medium text-foreground">{userDisplayName(user)}</span>
            </div>
          )}
          {!loading && !user && (
            <Link href="/auth/login" className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800">
              Sign In
            </Link>
          )}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-900"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="animate-slide-up border-t border-slate-200 bg-white px-4 py-3 sm:hidden">
          <div className="flex flex-col gap-1">
            <MobileNavLink href="/interview" active={pathname.startsWith('/interview')} onClick={() => setMobileOpen(false)}>Practice</MobileNavLink>
            <MobileNavLink href="/mock" active={pathname.startsWith('/mock')} onClick={() => setMobileOpen(false)}>Mock Interview</MobileNavLink>
            <MobileNavLink href="/cv" active={pathname.startsWith('/cv')} onClick={() => setMobileOpen(false)}>
              <span className="flex items-center gap-2">
                My CV
                {cvUploaded && <span className="h-1.5 w-1.5 rounded-full bg-steel" />}
              </span>
            </MobileNavLink>
            <MobileNavLink href="/dashboard" active={pathname.startsWith('/dashboard')} onClick={() => setMobileOpen(false)}>Progress</MobileNavLink>
            {!loading && user && (
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <UserAvatar user={user} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">{userDisplayName(user)}</p>
                  <button
                    type="button"
                    onClick={() => { signOut(); setMobileOpen(false) }}
                    className="text-xs font-semibold text-muted-fg underline-offset-2 hover:text-foreground hover:underline"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={clsx(
        'rounded-md px-4 py-1.5 text-sm transition',
        active ? 'bg-slate-900 text-white font-medium' : 'text-slate-500 font-medium hover:text-slate-900'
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
        'rounded-md px-3 py-2 text-sm transition',
        active ? 'bg-slate-900 font-medium text-white' : 'text-slate-500 font-medium hover:bg-slate-50 hover:text-slate-900'
      )}
    >
      {children}
    </Link>
  )
}
