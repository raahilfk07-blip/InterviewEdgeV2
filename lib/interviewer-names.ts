/** First names — used only for random interviewer display (not tied to real people). */
const FEMALE_FIRST = [
  'Sarah',
  'Priya',
  'Rachel',
  'Emma',
  'Olivia',
  'Sophia',
  'Maya',
  'Nina',
  'Claire',
  'Hannah',
  'Zoe',
  'Aisha',
  'Mei',
  'Elena',
  'Fatima',
  'Charlotte',
  'Amelia',
  'Victoria',
  'Isabella',
  'Grace',
]

const MALE_FIRST = [
  'James',
  'Michael',
  'Daniel',
  'Ryan',
  'Ethan',
  'Marcus',
  'David',
  'Alex',
  'Oliver',
  'Noah',
  'Liam',
  'Arjun',
  'Ben',
  'Chris',
  'Sam',
  'Tom',
  'Lucas',
  'Henry',
  'Jack',
  'William',
]

const LAST_NAMES = [
  'Chen',
  'Wright',
  'Sharma',
  'Torres',
  'Okonkwo',
  'Patel',
  'Kim',
  'Singh',
  'Nakamura',
  'Okafor',
  'Reyes',
  'Foster',
  'Hayes',
  'Brooks',
  'Nguyen',
  'Khan',
  'Silva',
  'Murphy',
  'Park',
  'Cohen',
  'Lindberg',
  'Ibrahim',
  'Vaughn',
  'Mensah',
  'Carvalho',
]

/**
 * Random full name for the on-screen interviewer, matching voice gender.
 */
export function generateRandomInterviewerName(gender: 'male' | 'female'): string {
  const firstPool = gender === 'female' ? FEMALE_FIRST : MALE_FIRST
  const first = firstPool[Math.floor(Math.random() * firstPool.length)] ?? firstPool[0]
  const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)] ?? LAST_NAMES[0]
  return `${first} ${last}`
}
