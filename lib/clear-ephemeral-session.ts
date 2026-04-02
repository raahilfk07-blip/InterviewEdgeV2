/**
 * Session-only keys to clear on sign-out so CV/drill queues never bleed across users.
 */
const SESSION_KEYS = [
  'ie_cv_questions_v1',
  'cv_mock_queue',
  'ie_drill_plan_v1',
  'ie_drill_queue_v1',
  'ie_drill_scores_v1',
] as const

/** Prefix keys written per feedback save dedupe */
const SESSION_PREFIX = 'ie_progress_saved_'

export function clearEphemeralSessionStorage(): void {
  if (typeof sessionStorage === 'undefined') return
  try {
    for (const k of SESSION_KEYS) {
      sessionStorage.removeItem(k)
    }
    const toRemove: string[] = []
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i)
      if (k?.startsWith(SESSION_PREFIX)) toRemove.push(k)
    }
    toRemove.forEach((k) => sessionStorage.removeItem(k))
  } catch {
    /* ignore */
  }
}
