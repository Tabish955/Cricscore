/**
 * Run-rate utilities (CRR / RRR). Pure; no I/O.
 *
 * Sources: the feed embeds everything needed inside the score string, e.g.
 * "141/6 (19.2/20 ov, target 168)" — used overs, innings ball allowance and
 * the chase target. Nothing is inferred when the string lacks them; the
 * figure is simply omitted.
 */
import { parseScoreText } from './score'

export interface RateSet {
  /** Current run rate (runs per over, one decimal's worth of precision). */
  crr: number | null
  /** Required run rate for the chasing side; null for a first innings or a finished chase. */
  rrr: number | null
}

const ONE_DECIMAL = /^(\d+)(?:\.([0-6]))?$/

/** "42.6" (42 overs, 6 balls) -> 258 balls. Notation part must be 0-6. Never returns a guess. */
export function oversToBalls(overs: string): number | null {
  const m = ONE_DECIMAL.exec(overs.trim())
  if (!m) return null
  const full = Number(m[1])
  const part = m[2] !== undefined ? Number(m[2]) : 0
  if (!Number.isFinite(full) || !Number.isFinite(part) || part > 6) return null
  return full * 6 + part
}

/** "179/7 (42.6/50 ov, target 168)" -> { balls: 258, allowanceBalls: 300, target: 168 } */
export function parseScoreContext(score: string): { balls: number | null; allowanceBalls: number | null; target: number | null } {
  const used = /\((\d+(?:\.\d{1,2})?)\s*\/\s*(\d+)\s*ov/.exec(score)
  const usedBare = /\((\d+(?:\.\d{1,2})?)\s*ov/.exec(score)
  const target = /(?:target\s+|T:\s*)(\d+)/i.exec(score)
  const balls = used ? oversToBalls(used[1]!) : usedBare ? oversToBalls(usedBare[1]!) : null
  const allowanceBalls = used ? oversToBalls(`${used[2]}.0`) : null
  return { balls, allowanceBalls, target: target ? Number(target[1]) : null }
}

/**
 * Compute CRR/RRR from the embedded score context.
 * `oversFallback` is the separate `overs` field (often empty in this feed) — used only when the
 * score string carries no overs of its own.
 */
export function computeRates(score: string, oversFallback = '', chase?: { target?: number | null; ballLimit?: number | null }): RateSet {
  // A multi-innings aggregate cannot be divided by one innings' overs.
  if (/[&]/.test(score)) return { crr: null, rrr: null }
  const parsed = parseScoreText(score)
  if (!parsed) return { crr: null, rrr: null }
  const ctx = parseScoreContext(score)
  const balls = ctx.balls ?? (oversFallback ? oversToBalls(oversFallback) : null)
  if (balls === null) return { crr: null, rrr: null }
  const crr = balls > 0 ? (parsed.runs * 6) / balls : null
  const target = chase?.target ?? ctx.target
  const ballLimit = chase?.ballLimit ?? ctx.allowanceBalls

  let rrr: number | null = null
  if (target != null && ballLimit != null && Number.isInteger(target) && target > 0 && Number.isInteger(ballLimit) && ballLimit > 0 && parsed.wickets !== 10) {
    const remainingRuns = target - parsed.runs
    const remainingBalls = ballLimit - balls
    // Chase already won, or the innings is over: required rate is meaningless.
    if (remainingRuns > 0 && remainingBalls > 0) rrr = (remainingRuns * 6) / remainingBalls
  }
  return { crr, rrr }
}

/** "4.15" style; em-dash when unknown. */
export function formatRate(rate: number | null): string {
  return rate === null || !Number.isFinite(rate) ? '–' : rate.toFixed(2)
}

/** Provider innings IDs beat array order. Ambiguous multi-row feeds are omitted. */
export function currentInningsScore<T extends { inningsId?: number | null; score?: string }>(scores: readonly T[]): T | null {
  if (scores.length === 1) return scores[0]!
  if (!scores.length) return null
  if (scores.some(s => !Number.isInteger(s.inningsId) || s.inningsId! <= 0)) {
    const chases = scores.filter(s => parseScoreContext(s.score ?? '').target !== null)
    return chases.length === 1 ? chases[0]! : null
  }
  const latest = Math.max(...scores.map(s => s.inningsId!))
  const hits = scores.filter(s => s.inningsId === latest)
  return hits.length === 1 ? hits[0]! : null
}
