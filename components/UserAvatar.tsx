'use client'

import clsx from 'clsx'
import type { User } from '@supabase/supabase-js'

function displayName(user: User) {
  return (
    user.user_metadata?.name ||
    user.user_metadata?.full_name ||
    user.email?.split('@')[0] ||
    'User'
  )
}

function avatarUrl(user: User) {
  const m = user.user_metadata as Record<string, unknown> | undefined
  const u = m?.avatar_url ?? m?.picture
  return typeof u === 'string' && u.startsWith('http') ? u : null
}

export function UserAvatar({
  user,
  size = 'sm',
  className,
}: {
  user: User
  size?: 'sm' | 'md'
  className?: string
}) {
  const url = avatarUrl(user)
  const name = displayName(user)
  const initials = name
    .split(/\s+/)
    .map((s: string) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?'

  const dim = size === 'md' ? 'h-9 w-9 text-xs' : 'h-7 w-7 text-[10px]'

  if (url) {
    return (
      <img
        src={url}
        alt=""
        width={size === 'md' ? 36 : 28}
        height={size === 'md' ? 36 : 28}
        referrerPolicy="no-referrer"
        className={clsx('shrink-0 rounded-full border-2 border-border bg-muted object-cover', dim, className)}
      />
    )
  }

  return (
    <div
      className={clsx(
        'flex shrink-0 items-center justify-center rounded-full border-2 border-border bg-accent/15 font-bold text-foreground',
        dim,
        className
      )}
      aria-hidden
    >
      {initials}
    </div>
  )
}

export function userDisplayName(user: User) {
  return displayName(user)
}
