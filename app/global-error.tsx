'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-studio px-4 text-center text-slate-100">
        <h1 className="mb-2 text-xl font-bold">Something went wrong</h1>
        <p className="mb-6 max-w-sm text-sm text-slate-400">
          {error.message || 'Please refresh the page or try again.'}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-steel px-6 py-2.5 text-sm font-bold text-white"
        >
          Try again
        </button>
      </body>
    </html>
  )
}
