'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import { clearEphemeralSessionStorage } from '@/lib/clear-ephemeral-session'

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    let subscription: { unsubscribe: () => void } | null = null

    try {
      const supabase = createClient()

      supabase.auth.getUser()
        .then(({ data: { user } }) => {
          if (!mounted) return
          setUser(user)
        })
        .catch(() => {
          if (!mounted) return
          setUser(null)
        })
        .finally(() => {
          if (!mounted) return
          setLoading(false)
        })

      const authSub = supabase.auth.onAuthStateChange((_event, session) => {
        if (!mounted) return
        setUser(session?.user ?? null)
      })
      subscription = authSub.data.subscription
    } catch {
      if (mounted) {
        setUser(null)
        setLoading(false)
      }
    }

    return () => {
      mounted = false
      subscription?.unsubscribe()
    }
  }, [])

  const signOut = async () => {
    clearEphemeralSessionStorage()
    const supabase = createClient()
    await supabase.auth.signOut()
    setUser(null)
    window.location.href = '/'
  }

  return { user, loading, signOut }
}
