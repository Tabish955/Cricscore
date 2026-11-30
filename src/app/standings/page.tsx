'use client'

import {ArchiveStandings} from '@/components/ArchiveStandings'
import {RankingsPanel} from '@/components/RankingsPanel'
import { useQueries } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchList, fetchStandings } from '@/lib/api/client'
import { listPollInterval, POLL } from '@/lib/polling'
import { StandingsTable } from '@/components/StandingsTable'
import { EmptyState, ErrorState, LoadingCard, CoverageNote } from '@/components/States'

export default function StandingsPage() {
  const [leagueInput, setLeagueInput] = useState('')
  const [activeLeague, setActiveLeague] = useState<string | null>(null)
  const [season, setSeason] = useState('')

  const results = useQueries({
    queries: (['live', 'recent', 'upcoming'] as const).map((kind) => ({
      queryKey: ['cb-list', kind],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchList(kind, signal),
      refetchInterval: listPollInterval(kind),
    })),
  })

  const discovered = useMemo(() => {
    const map = new Map<string, string>()
    for (const r of results) {
      for (const m of r.data?.data.matches ?? []) {
        if (m.provider === 'espn' && m.seriesId && !map.has(m.seriesId)) {
          map.set(m.seriesId, m.seriesName || `League ${m.seriesId}`)
        }
      }
    }
    return [...map.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name))
  }, [results])

  const standingsQ = useQuery({
    queryKey: ['standings', activeLeague, season],
    queryFn: ({ signal }) => fetchStandings(activeLeague!, signal, season || undefined),
    enabled: !!activeLeague,
    retry: false,
    refetchInterval: POLL.standings,

  })

  const choose = (id: string) => {
    setActiveLeague(id)
    setLeagueInput(discovered.find(l => l.id === id)?.name ?? '')
    setSeason('')
  }


  return (
    <div className="flex flex-col gap-3">
      <div>
        <h1 className="text-xl font-black tracking-tight text-pine-900">Standings</h1>
        <p className="text-[11px] text-slate-500">Follow the race for qualification: points, positions and net run rate.</p>
      </div>

      <RankingsPanel />
      <ArchiveStandings />

      <section aria-label="Choose a league" className="rounded-xl border border-edge bg-card p-3">
        <h2 className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Choose a competition</h2>
        <label className="mt-3 block text-sm font-semibold">Search competition
          <input type="search" value={leagueInput} onChange={e=>setLeagueInput(e.target.value)} placeholder="Type a league or tournament name" aria-controls="competition-suggestions" className="mt-1 block w-full rounded-lg border border-edge bg-white px-3 py-2" />
        </label>
        <ul id="competition-suggestions" aria-label="Competition suggestions" className="mt-2 max-h-64 overflow-y-auto divide-y divide-edge">
          {discovered.filter(l=>l.name.toLowerCase().includes(leagueInput.trim().toLowerCase())).map(l=><li key={l.id}><button type="button" onClick={()=>choose(l.id)} aria-pressed={activeLeague===l.id} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-pine-50">{l.name}</button></li>)}
        </ul>
        {!discovered.some(l=>l.name.toLowerCase().includes(leagueInput.trim().toLowerCase())) ? <p role="status" className="py-2 text-sm">No matching competition in the current fixture window.</p> : null}
        {activeLeague ? <label className="mt-3 block text-sm font-semibold">Season
          <select value={season} onChange={e=>setSeason(e.target.value)} className="ml-3 rounded-lg border border-edge bg-white px-3 py-2">
            <option value="">Latest published season</option>
            {Array.from({length:15},(_,i)=>String(new Date().getUTCFullYear()-i)).map(y=><option key={y} value={y}>{y}</option>)}
          </select>
        </label> : null}
        <p className="mt-2 text-xs text-slate-500">Competitions are discovered from current fixtures. Historical seasons are shown only when the source confirms the requested year.</p>
      </section>

      {activeLeague ? (
        <section aria-label="League table" className="overflow-hidden rounded-xl border border-edge bg-card">
          <div className="p-3">
            {standingsQ.isPending ? (
              <LoadingCard label="Fetching standings…" />
            ) : standingsQ.isError && !standingsQ.data ? (
              <ErrorState title="Standings unavailable" detail={standingsQ.error instanceof Error ? standingsQ.error.message : undefined} onRetry={() => standingsQ.refetch()} />
            ) : standingsQ.data ? (
              <StandingsTable view={standingsQ.data.data} />
            ) : null}
          </div>
        </section>
      ) : (
        <EmptyState title="Pick a league to see its table" hint="Search by competition name above—no league ID needed." />
      )}
      <CoverageNote>Empty groups usually mean bilateral series (no league table exists). Net run rate is displayed exactly as published; missing values render as a dash.</CoverageNote>
    </div>
  )
}
