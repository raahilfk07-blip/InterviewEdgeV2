/**
 * Session keys for interviewer identity (visual + voice + display name).
 * Reset when starting a new interview so each run can roll 50/50 gender + new random name.
 */
export const INTERVIEWER_SESSION_KEYS = ['ai_profile', 'ai_profile_gender', 'ai_interviewer_name'] as const

export function resetInterviewerSessionIdentity(): void {
  if (typeof window === 'undefined') return
  for (const key of INTERVIEWER_SESSION_KEYS) {
    sessionStorage.removeItem(key)
  }
}
