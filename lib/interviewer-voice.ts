export const MALE_INTERVIEWER_VOICE_ID = 'P4DhdyNCB4Nl6MA0sL45'
export const FEMALE_INTERVIEWER_VOICE_ID = '4CrZuIW9am7gYAxgo2Af'

export type InterviewerVoice = 'male' | 'female'

/**
 * Uses the same session key as AIInterviewer profile selection.
 * Profile index mapping:
 * 0 Sarah (female), 1 James (male), 2 Priya (female), 3 Michael (male), 4 Rachel (female)
 */
export function getInterviewerVoiceIdForSession(): string {
  if (typeof window === 'undefined') return MALE_INTERVIEWER_VOICE_ID

  const gender = sessionStorage.getItem('ai_profile_gender')
  if (gender === 'female') return FEMALE_INTERVIEWER_VOICE_ID
  if (gender === 'male') return MALE_INTERVIEWER_VOICE_ID

  const stored = sessionStorage.getItem('ai_profile')
  const idx = stored ? parseInt(stored, 10) : NaN
  const isFemale = idx === 0 || idx === 2 || idx === 4
  return isFemale ? FEMALE_INTERVIEWER_VOICE_ID : MALE_INTERVIEWER_VOICE_ID
}

