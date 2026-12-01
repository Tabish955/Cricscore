'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { MatchView } from '@/lib/api/normalize'
import { matchHref, venueLine, formatMatchDate, formatMatchTime } from '@/lib/format'
import { TeamBadge } from './TeamBadge'
import { RatesLine } from './RatesLine'
import { StatusBadge } from './StatusBadge'
import {CardWinProbability} from './match/WinProbability'
import { isBatting } from '@/lib/batting'
import { FavoriteMatchButton } from './FavoriteToggle'
import { splitScoreForDisplay, scoreForTeam, sideForScore } from '@/lib/score'

function TeamRow({ m, team }: { m: MatchView; team: MatchView['team1'] }) {
  const batting = isBatting(m,team)
  const known = isBatting(m,m.team1) || isBatting(m,m.team2)
  const label = team?.name ?? 'Team to be confirmed'
  const short = team?.short ?? ''
  const hit = team ? scoreForTeam(m.scores, team) : null
  const disp = hit ? splitScoreForDisplay(hit.score) : null
  return (
    <div aria-label={batting ? `${label}, batting` : undefined} className="grid min-h-[58px] grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-2.5">
      <TeamBadge
        assetKey={team?.id ? `${m.provider}:${team.id}` : `${m.provider}:${label}`}
        name={label}
        short={short}
        imageUrl={team?.imageUrl ?? null}
        flagUrl={team?.flagUrl} flagHighResUrl={team?.flagHighResUrl}
        size="md"
      />
      <span className={`min-w-0 break-words text-base ${batting ? 'font-bold text-ink' : known ? 'font-medium text-slate-500' : 'font-semibold text-ink'}`}  title={label}>
        {label}
      </span>
      {hit ? (
        <span key={hit.score + hit.overs} className={`score-flash score-nums col-span-2 flex min-w-0 flex-col items-end [overflow-wrap:anywhere] text-right font-display text-2xl ${batting ? 'font-bold text-ink' : known ? 'font-medium text-slate-500' : 'font-bold text-pine-950'}`} >
          {disp!.main}
          {hit.declared ? <span title="declared">*</span> : null}
          {hit.overs ? <span className="mt-1 block font-sans text-[10px] font-medium text-slate-500">({hit.overs} ov)</span> : disp!.sub ? <span className="score-nums mt-1 block font-sans text-[9.5px] font-medium text-slate-500">{disp!.sub}</span> : null}
        </span>
      ) : null}
    </div>
  )
}

export function MatchCard({ match, index }: { match: MatchView; index?: number }) {
  // Date/time text renders only after mount; server (UTC) and browser timezones
  // differ, so SSR and hydration would otherwise print different clocks.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const href = matchHref(match)
  const t1 = match.team1
  const t2 = match.team2
  // Innings that did not map to either team (name mismatch), shown plainly, never forced into alignment.
  const unmatched = match.scores.filter(s => sideForScore(match, s) === null)
  const time = formatMatchTime(match.startDateMs)
  const venue = venueLine(match.venueGround, match.venueCity, match.venueCountry)
  const dateText = match.startDateMs ? `${formatMatchDate(match.startDateMs)}${time ? ` · ${time}` : ''}` : match.startTimeText ?? 'Time to be confirmed'
  const live = match.badge === 'live'

  return (
    <article
      className={`match-card group lift flex min-w-0 flex-col overflow-hidden rounded-lg border shadow-card transition-shadow duration-200 hover:shadow-lift ${
        live ? 'border-edge bg-card' : 'border-edge bg-card'
      }`}
      aria-label={match.teams || 'Match'}
    >
      <div className="flex items-center gap-2 border-b border-edge/70 px-4 pb-2.5 pt-3.5">
        <span className="min-w-0 truncate font-sans text-[11px] font-semibold text-pine-900" title={match.seriesName}>
          {match.seriesName || 'Cricket match'}
        </span>
        {match.format ? (
          <span className="shrink-0 rounded border border-pine-800/30 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-pine-800">
            {match.format}
          </span>
        ) : (
          <span className="shrink-0 rounded border border-edge px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-400">Format n/a</span>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <StatusBadge badge={match.badge} label={match.badgeLabel} />
          <FavoriteMatchButton
            match={{
              key: match.key,
              provider: match.provider,
              matchId: match.matchId,
              label: match.teams || `${t1?.name ?? '?'} vs ${t2?.name ?? '?'}`,
              seriesName: match.seriesName,
              href,
            }}
          />
        </div>
      </div>

      <Link href={href} className="block rounded-b-2xl px-4 pb-3 pt-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brass">
        <TeamRow m={match} team={t1} />
        <div className="border-t border-edge/50" />
        <TeamRow m={match} team={t2} />
        {unmatched.map((s, i) => (
          <div key={i} className="flex items-center justify-between gap-2 border-t border-dashed border-edge/70 py-0.5 text-[11px] text-slate-500">
            <span className="truncate">{s.team || `Innings ${i + 1}`}</span>
            <span className="score-nums min-w-0 break-words text-right">{s.score}{s.declared ? '*' : ''}{s.overs ? ` (${s.overs} ov)` : ''}</span>
          </div>
        ))}
        {match.status ? (
          <p className="mt-2 font-sans text-xs font-medium leading-snug text-pine-800" title={match.status}>
            {match.status}
          </p>
        ) : null}
        {live ? <RatesLine scores={match.scores} tone="light" /> : null}
      </Link>

      <CardWinProbability match={match}/>
      <div className="mt-auto flex flex-wrap items-center gap-x-2 border-t border-edge/70 px-4 py-2 text-[10px] text-slate-400">
        {venue ? <span className="max-w-[55%] truncate" title={venue}>{venue}</span> : null}
        <span className="tabular ml-auto whitespace-nowrap" title="Times shown in your local time">{mounted ? dateText : '–'}</span>
      </div>
    </article>
  )
}
