'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchList } from '@/lib/api/client'
import { listPollInterval } from '@/lib/polling'
import { useOnlineStatus, useDebouncedValue } from '@/lib/hooks'
import { rememberTeamAssets } from '@/lib/storage'
import { MatchCard } from '@/components/MatchCard'
import { BoardDensity } from '@/components/BoardDensity'
import { HeroMatch } from '@/components/HeroMatch'
import { FetchStatus } from '@/components/FetchStatus'
import { LoadingCard, EmptyState, ErrorState } from '@/components/States'
import { sortByImportance } from '@/lib/importance'

type Tab = 'live' | 'recent' | 'upcoming'
const TABS: Array<{ id: Tab; label: string; hint: string }> = [
  { id: 'live', label: 'Live now', hint: 'In play now' },
  { id: 'recent', label: 'Results', hint: 'Completed / latest results' },
  { id: 'upcoming', label: 'Fixtures', hint: 'Scheduled fixtures' },
]

export default function HomePage() {
  const [tab, setTab] = useState<Tab>('live')
  const [text, setText] = useState('')
  const [format, setFormat] = useState<string>('all')
  const [series, setSeries] = useState<string>('all')
  const queryText = useDebouncedValue(text, 350)
  const online = useOnlineStatus()
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const query = useQuery({
    queryKey: ['cb-list', tab],
    queryFn: ({ signal }) => fetchList(tab, signal),
    refetchInterval: listPollInterval(tab),
    placeholderData: keepPreviousData,
  })

  const result = query.data?.data
  const matches = useMemo(() => sortByImportance(result?.matches ?? []), [result])

  // Populate the verified team-asset registry from what the feed actually served.
  useEffect(() => {
    if (!matches.length) return
    rememberTeamAssets(
      matches.flatMap((m) => [
        { key: m.team1?.id ? `${m.provider}:${m.team1.id}` : '', imageUrl: m.team1?.imageUrl ?? null },
        { key: m.team2?.id ? `${m.provider}:${m.team2.id}` : '', imageUrl: m.team2?.imageUrl ?? null },
      ]).filter((e) => e.key),
    )
  }, [matches])

  const formats = useMemo(() => [...new Set(matches.map((m) => m.format || 'Unknown'))].sort(), [matches])
  const seriesList = useMemo(() => [...new Set(matches.map((m) => m.seriesName).filter(Boolean))].sort(), [matches])

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase()
    return matches.filter((m) => {
      if (format !== 'all' && (m.format || 'Unknown') !== format) return false
      if (series !== 'all' && m.seriesName !== series) return false
      if (!q) return true
      const hay = [m.teams, m.seriesName, m.venueGround, m.venueCity, m.team1?.name, m.team2?.name, m.format, m.status]
        .filter(Boolean).join(' ').toLowerCase()
      return hay.includes(q)
    })
  }, [matches, queryText, format, series])

  const changeTab = useCallback((next:Tab) => { setTab(next); setFormat('all'); setSeries('all') }, [])

  const onTabKeyDown = useCallback((event: React.KeyboardEvent, index: number) => {
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TABS.length - 1
    else return
    event.preventDefault()
    const target = TABS[next]!
    changeTab(target.id)
    tabRefs.current[next]?.focus()
  }, [changeTab])

  const fetchedAtMs = query.dataUpdatedAt || null
  // The first live match (importance order) is promoted into the scoreboard hero.
  const featured = tab === 'live' ? filtered.find((m) => m.badge === 'live') ?? null : null
  const gridItems = featured ? filtered.filter((m) => m !== featured) : filtered
  const competitions = useMemo(() => {
    const counts = new Map<string, number>()
    matches.forEach(m => { if(m.seriesName) counts.set(m.seriesName, (counts.get(m.seriesName) ?? 0) + 1) })
    return [...counts].sort((a,b) => b[1]-a[1])
  }, [matches])

  return (
    <div className="matchday flex flex-col gap-6">
      {/* Page heading + freshness */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-5xl font-bold tracking-tight text-pine-950 sm:text-6xl">The matchday desk</h1>
          <p className="mt-2 max-w-md text-xs leading-5 text-slate-500 sm:text-[13px]">The scores. The sessions. The next ball.</p>
        </div>
        <FetchStatus
          lastOkMs={fetchedAtMs}
          isFetching={query.isFetching}
          isStale={query.isError && !!result}
          onRefresh={() => query.refetch()}
          compact
        />
      </div>

      {!online ? (
        <p role="alert" className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
          You appear to be offline. Polling is paused; scores on screen are the last good data.
        </p>
      ) : null}

      {/* Tabs */}
      <div role="tablist" aria-label="Match lists" className="matchday-tabs flex gap-2 border-b border-edge">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { tabRefs.current[i] = el }}
            role="tab"
            aria-selected={tab === t.id}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => changeTab(t.id)}
            onKeyDown={(e) => onTabKeyDown(e, i)}
            title={t.hint}
            className={`-mb-px min-h-[48px] rounded-t-md border-b-2 px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass ${
              tab === t.id ? 'border-brass text-pine-950' : 'border-transparent text-slate-500 hover:text-pine-900'
            }`}
          >
            {t.label}
            {tab === t.id && result ? <span className="tabular ml-1.5 text-[10px] font-semibold text-pine-700">{result.count}</span> : null}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="match-filters flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Filter matches by team, series or venue</span>
          <svg aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            type="search"
            placeholder="Filter by team, series, venue…"
            className="w-full rounded-md border border-edge bg-white py-3 pl-10 pr-3 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass"
          />
        </label>
        <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
          Format
          <select value={format} onChange={(e) => setFormat(e.target.value)} className="rounded-lg border border-edge bg-white px-2.5 py-2.5 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass">
            <option value="all">All</option>
            {formats.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </label>
        <label className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-slate-500">
          Series
          <select value={series} onChange={(e) => setSeries(e.target.value)} className="max-w-full sm:max-w-[220px] rounded-lg border border-edge bg-white px-2 py-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass">
            <option value="all">All series</option>
            {seriesList.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      </div>

      {text || format !== 'all' || series !== 'all' ? <div className="flex items-center justify-between gap-3 text-xs text-slate-600"><span>{filtered.length} matching {filtered.length === 1 ? 'match' : 'matches'}</span><button type="button" className="min-h-[44px] font-semibold text-brass hover:underline" onClick={()=>{setText('');setFormat('all');setSeries('all')}}>Clear filters</button></div> : null}
      <div className="flex items-center justify-between gap-4 border-t border-edge pt-4"><p className="text-xs text-slate-500">{TABS.find(t => t.id === tab)?.hint}</p><BoardDensity /></div>
      {/* Content */}
      {query.isPending ? (
        <LoadingCard label={`Fetching ${tab} matches…`} />
      ) : query.isError && !result ? (
        <ErrorState
          title={`Could not load ${tab} matches`}
          detail={query.error instanceof Error ? query.error.message : 'Unknown error'}
          onRetry={() => query.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={matches.length === 0 ? `No ${tab} matches right now` : 'Nothing matches these filters'}
          hint={matches.length === 0
            ? 'Check the fixtures for what’s next, or return later for the latest scores.'
            : 'Clear the search or filters to see more.'}
        >
          {matches.length > 0 ? (
            <button type="button" onClick={() => { setText(''); setFormat('all'); setSeries('all') }} className="rounded-md border border-edge bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass">
              Clear filters
            </button>
          ) : null}
        </EmptyState>
      ) : (
        <div className="matchday-layout grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0 space-y-7">
            {featured ? <div><div className="mb-3 flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-brass" aria-hidden="true" /><h2 className="text-xs font-bold text-pine-950">In focus</h2><span className="ml-auto text-[11px] text-slate-500">Live match</span></div><HeroMatch match={featured} /></div> : null}
            {gridItems.length ? <section aria-labelledby="matchboard-heading">
              <div className="mb-3 flex items-center justify-between gap-2"><h2 id="matchboard-heading" className="font-display text-2xl font-bold text-pine-950">{tab === 'live' ? 'Around the grounds' : tab === 'recent' ? 'The results board' : 'Coming up'}</h2><span className="text-xs text-slate-500">{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</span></div>
              <div className="grid min-w-0 gap-4 md:grid-cols-2">{gridItems.map((m) => <MatchCard key={m.key} match={m} />)}</div>
            </section> : null}
          </div>
          <aside className="matchday-rail min-w-0 space-y-6 lg:sticky lg:top-24" aria-label="Matchday navigation">
            <details open className="competition-index rounded-lg border border-edge bg-white">
              <summary className="cursor-pointer px-5 py-4 text-sm font-bold text-pine-950">Competitions <span className="ml-1 text-xs font-normal text-slate-500">({competitions.length})</span></summary>
              <div className="border-t border-edge px-2 py-2">
                <button type="button" onClick={()=>setSeries('all')} aria-pressed={series === 'all'} className={`flex min-h-[44px] w-full items-center justify-between rounded px-3 text-left text-xs font-semibold ${series === 'all' ? 'bg-pine-50 text-pine-950' : 'text-slate-600 hover:bg-pine-50'}`}>All competitions <span className="tabular">{matches.length}</span></button>
                {competitions.map(([name,count])=><button type="button" key={name} onClick={()=>setSeries(name)} aria-pressed={series === name} className={`flex min-h-[48px] w-full items-center justify-between gap-4 rounded px-3 py-2 text-left text-xs leading-5 ${series === name ? 'bg-pine-50 font-bold text-pine-950' : 'text-slate-600 hover:bg-pine-50'}`}><span>{name}</span><span className="tabular text-slate-500">{count}</span></button>)}
              </div>
            </details>
            <section className="border-t-2 border-pine-950 pt-4"><h2 className="font-display text-2xl font-bold text-pine-950">Keep your cricket close.</h2><p className="mt-2 text-xs leading-6 text-slate-600">Save a match or team with the star. Find them here whenever you return.</p><Link href="/favorites" className="mt-3 inline-flex min-h-[44px] items-center text-xs font-bold text-brass hover:underline">Go to favorites <span className="ml-2" aria-hidden="true">↗</span></Link></section>
            <p className="text-[11px] leading-5 text-slate-500">Match times follow your local timezone. Scores refresh automatically while this page is open.</p>
          </aside>
        </div>
      )}

      {query.isError && result ? (
        <p role="alert" className="rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-900">
          Refresh failed ({query.error instanceof Error ? query.error.message : 'network error'}). Scores above are the last good data, retrying automatically with backoff.
        </p>
      ) : null}
    </div>
  )
}
