/**
 * Premium Claude models for CV screening & tailored question generation.
 * Resolved at call time so serverless env vars apply. Override with ANTHROPIC_CV_MODEL.
 */
export function cvPremiumModel(): string {
  return process.env.ANTHROPIC_CV_MODEL ?? 'claude-opus-4-6'
}
