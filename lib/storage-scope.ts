/**
 * Namespace localStorage keys per Supabase user so switching accounts or
 * guest → signed-in does not leak another user's offline data.
 * Guest / signed-out usage uses the "guest" scope.
 */

export const GUEST_SCOPE = 'guest'

export function scopeSuffix(userId: string | null | undefined): string {
  return userId && userId.length > 0 ? userId : GUEST_SCOPE
}

/** e.g. ie_history_v1::<uuid> or ie_history_v1::guest */
export function scopedStorageKey(baseKey: string, userId: string | null | undefined): string {
  return `${baseKey}::${scopeSuffix(userId)}`
}
