'use client'
import Link from 'next/link'
import { PlayerAvatar } from '@/components/PlayerAvatar'
import type { MatchView, ScorecardView } from '@/lib/api/normalize'

/** Exact unique full-name join is allowed only within this match/provider. */
export function awardPlayers(match: MatchView, scorecard?: ScorecardView) {
  const published = match.matchAwards?.length ? match.matchAwards : match.playerOfTheMatch.map(name => ({name,playerId:null}))
  const rows = scorecard?.innings.flatMap(i => [...i.batsmen, ...i.bowlers]) ?? []
  return published.map(award => {
    const ids = new Set(rows.filter(r => r.name.trim().toLowerCase() === award.name.trim().toLowerCase() && r.id).map(r => r.id!))
    const id = award.playerId || (ids.size === 1 ? [...ids][0]! : null)
    const performances = scorecard?.innings.flatMap((innings, index) => {
      const bat = id ? innings.batsmen.find(p => p.id === id) : undefined
      const bowl = id ? innings.bowlers.find(p => p.id === id) : undefined
      return [bat?.runs != null ? `Innings ${index + 1}: ${bat.runs} runs${bat.balls != null ? ` off ${bat.balls} balls` : ''}` : '', bowl?.wickets != null && bowl.runs != null ? `Innings ${index + 1}: ${bowl.wickets}/${bowl.runs}${bowl.overs ? ` in ${bowl.overs} overs` : ''}` : ''].filter(Boolean)
    }) ?? []
    return {...award,playerId:id,performances}
  })
}
export function MatchAwards({ match, scorecard }: {match:MatchView;scorecard?:ScorecardView}) {
  const winners = awardPlayers(match,scorecard)
  if (!winners.length) return null
  return <section aria-label="Player of the match" className="overflow-hidden rounded-xl border border-brass/40 bg-card shadow-card">
    <div className="border-b border-brass/20 bg-brass/10 px-5 py-3"><h2 className="text-xs font-bold uppercase tracking-[0.16em] text-pine-950">Player of the match</h2></div>
    <div className="grid gap-4 p-5 sm:grid-cols-2">{winners.map((winner,index) => {
      const content = <><PlayerAvatar provider={match.provider} playerId={winner.playerId} name={winner.name} size={64}/><div className="min-w-0"><h3 className="break-words font-display text-2xl font-bold text-pine-950">{winner.name}</h3><div className="mt-1 space-y-1 text-xs leading-5 text-slate-600">{winner.performances.length ? winner.performances.map(line=><p key={line}>{line}</p>) : <p>Performance details unavailable</p>}</div>{winner.playerId && ['cb','espn'].includes(match.provider) ? <span className="mt-2 inline-block text-xs font-bold text-pine-800">View full profile →</span> : null}</div></>
      const params = new URLSearchParams({name:winner.name,match:match.matchId,...(match.seriesId ? {league:match.seriesId} : {})})
      return winner.playerId && ['cb','espn'].includes(match.provider) ? <Link key={index} href={`/players/${match.provider}/${encodeURIComponent(winner.playerId)}?${params}`} className="flex min-w-0 items-start gap-4 rounded-lg p-2 transition-colors hover:bg-pine-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass">{content}</Link> : <div key={index} className="flex min-w-0 items-start gap-4 p-2">{content}</div>
    })}</div>
  </section>
}
