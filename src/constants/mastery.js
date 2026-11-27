/**
 * Shared mastery display and knowledge-gap thresholds (percent, 0–100).
 *
 * Aligns with Knowledge Profile bands:
 *   Strong     ≥ MASTERY_STRONG_THRESHOLD
 *   Improving  MASTERY_ATTENTION_THRESHOLD … below Strong
 *   Attention  below MASTERY_ATTENTION_THRESHOLD
 */

export const MASTERY_STRONG_THRESHOLD = 70
export const MASTERY_ATTENTION_THRESHOLD = 40

/** A concept is a knowledge gap when mastery is below this value. */
export const KNOWLEDGE_GAP_THRESHOLD = MASTERY_STRONG_THRESHOLD

/** Gaps below this value are high priority; otherwise medium (until Strong). */
export const HIGH_PRIORITY_THRESHOLD = MASTERY_ATTENTION_THRESHOLD
