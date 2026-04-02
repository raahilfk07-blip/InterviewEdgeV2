'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-8rem)] max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-danger/30 bg-danger/10">
        <AlertCircle className="h-7 w-7 text-danger" />
      </div>
      <h1 className="font-heading mb-2 text-xl font-extrabold text-foreground">Something broke</h1>
      <p className="mb-6 text-sm text-muted-fg">
        {error.message || 'An unexpected error occurred. Try again or go back home.'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full border-2 border-foreground bg-accent px-5 py-2.5 text-sm font-bold text-white shadow-pop"
        >
          Try again
        </button>
        <Link href="/" className="text-sm font-semibold text-accent underline">
          Home
        </Link>
      </div>
    </div>
  )
}
