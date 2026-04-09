export function countFillers(transcript: string): { counts: Record<string, number>; total: number } {
  const lower = transcript.toLowerCase()
  const sentences = lower.split(/[.!?]+/)

  let likeCount = 0
  const likeMatches = [...lower.matchAll(/\blike\b/g)]
  for (const m of likeMatches) {
    const before = lower.slice(Math.max(0, m.index! - 30), m.index!).trim()
    if (/\b(stocks?|things?|something|anything|companies|people|looks?|feels?|sounds?|seems?|would|more|much)\s*$/.test(before)) continue
    const after = lower.slice(m.index!, m.index! + 10)
    if (/^like\s+to\b/.test(after)) continue
    likeCount++
  }

  const counts: Record<string, number> = {
    um: (lower.match(/\bum+\b/g) ?? []).length,
    uh: (lower.match(/\buh+\b/g) ?? []).length,
    like: likeCount,
    'you know': (lower.match(/\byou\s+know\b/g) ?? []).length,
    basically: (lower.match(/\bbasically\b/g) ?? []).length,
    literally: (lower.match(/\bliterally\b/g) ?? []).length,
    actually: (lower.match(/\bactually\b/g) ?? []).length,
    so: sentences.filter((s) => s.trim().startsWith('so ')).length,
    right: (lower.match(/\bright\s*[?,.\n]/g) ?? []).length,
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  return { counts, total }
}
