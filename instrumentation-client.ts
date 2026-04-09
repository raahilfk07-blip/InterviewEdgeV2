import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || '',

  // Only send errors in production
  enabled: process.env.NODE_ENV === 'production',

  // Sample rate for error events (1.0 = send all errors)
  sampleRate: 1.0,

  // Sample rate for performance transactions (0.1 = 10% of page loads)
  tracesSampleRate: 0.1,

  // Do not send PII
  sendDefaultPii: false,

  // Filter noisy errors
  beforeSend(event) {
    // Ignore ResizeObserver errors (common browser noise)
    if (event.exception?.values?.[0]?.value?.includes('ResizeObserver')) {
      return null
    }
    // Ignore cancelled fetch (user navigated away)
    if (event.exception?.values?.[0]?.value?.includes('AbortError')) {
      return null
    }
    return event
  },

  // Tag environment
  environment: process.env.NODE_ENV,
})

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
