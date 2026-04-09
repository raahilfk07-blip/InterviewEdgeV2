import * as Sentry from '@sentry/nextjs'

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    Sentry.init({
      dsn: process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN || '',
      enabled: process.env.NODE_ENV === 'production',
      sampleRate: 1.0,
      tracesSampleRate: 0.1,
      sendDefaultPii: false,
      environment: process.env.NODE_ENV,
    })
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    Sentry.init({
      dsn: process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN || '',
      enabled: process.env.NODE_ENV === 'production',
      sampleRate: 1.0,
      tracesSampleRate: 0.1,
    })
  }
}

export { captureRequestError as onRequestError } from '@sentry/nextjs'
