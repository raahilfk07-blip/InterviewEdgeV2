/** Deterministic variety so the same seed picks consistently but different seeds spread across options. */
export function hashToIndex(seed: string, mod: number): number {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return hash % mod
}
