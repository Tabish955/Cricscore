import type { MatchView } from '@/lib/api/normalize'
import { computeRates, currentInningsScore, formatRate } from '@/lib/rates'

/**
 * Google-style run-rate line for a live/chasing innings. The feed embeds the
 * overs and target in the score string; when they are absent the figure is
 * omitted — never estimated.
 */
export function RatesLine({ scores, tone = 'dark' }: { scores: MatchView['scores']; tone?: 'dark' | 'light' }) {
  const live = currentInningsScore(scores)
  if (!live) return null
  const { crr, rrr } = computeRates(live.score, live.overs, live)
  if (crr === null && rrr === null) return null
  const color = tone === 'dark' ? 'text-[#bccbda]' : 'text-slate-500'
  return (
    <p className={`tabular mt-1 text-[10.5px] font-bold uppercase tracking-[0.14em] ${color}`}>
      {crr !== null ? <>CRR {formatRate(crr)}</> : null}
      {rrr !== null ? <span>{crr !== null ? ' · ' : ''}RRR <span className={tone === 'dark' ? 'text-white' : 'text-brass-deep'}>{formatRate(rrr)}</span></span> : null}
    </p>
  )
}
