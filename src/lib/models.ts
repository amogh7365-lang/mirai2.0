/**
 * Groq model constants — client AND server safe.
 * Kept separate from groq.ts (which uses server-only SDK) to avoid
 * breaking Next.js server/client module boundaries when imported in
 * client components.
 */

export const GROQ_FAST_MODEL = "llama-3.1-8b-instant"   // ~200-400ms TTFT on Groq
export const GROQ_DEEP_MODEL = "llama-3.3-70b-versatile" // ~400-800ms TTFT on Groq

export type ModelSpeed = "fast" | "deep"

export function resolveModel(speed: ModelSpeed): string {
  return speed === "fast" ? GROQ_FAST_MODEL : GROQ_DEEP_MODEL
}
