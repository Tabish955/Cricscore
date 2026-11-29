'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { type MatchView, type ScorecardView } from '@/lib/api/normalize'
import { toProxyUrl } from '@/lib/api/allowlist'
import { isSampleMode } from '@/lib/sample/mode'
import { parseAnalytics, metricValue, type Metric } from '@/lib/analytics'
import { PlayerStatistics } from './PlayerStatistics'
import { Partnerships } from './ExtendedInningsSections'

const names: Record<Metric, string> = { manhattan: 'Manhattan', rate: 'Run rate', worm: 'Worm' }
const colors = ['#17634a', '#ba6825', '#335c9d', '#933e79']
export function MatchStatistics({ match, scorecard }: { match: MatchView; scorecard?: ScorecardView }) {
  const [metric, setMetric] = useState<Metric>('manhattan')
  const [selected, setSelected] = useState('all')
  const qs = new URLSearchParams()
  try { const link = new URL(match.links.detail || '', 'https://cricketapi-beryl.vercel.app'); const league = link.searchParams.get('league'); if (league) qs.set('league', league) } catch { /* no context */ }
  const endpoint = qs.has('league') ? toProxyUrl(`/espn/match/${match.matchId}/analytics?${qs}`) : null
  const q = useQuery({ queryKey: ['analytics', match.key, qs.toString()], enabled: match.provider === 'espn' && !!endpoint && !isSampleMode(), staleTime: 30000, refetchInterval: match.live ? 60000 : false, retry: 1,
    queryFn: async ({ signal }) => {
      const response = await fetch(endpoint!, { cache: 'no-store', signal })
      if (!response.ok) throw new Error(`Statistics request failed (${response.status})`)
      return parseAnalytics(await response.json(), match.matchId)
    } })
  const series = (q.data?.innings || []).filter(i => i.points.length && (selected === 'all' || String(i.inningsId) === selected))
  const points = series.flatMap(i => i.points)
  const maxBall = Math.max(6, ...points.map(p => p.legalBalls))
  const maxValue = Math.max(1, ...points.map(p => metricValue(p, metric)))
  const x = (balls: number) => 45 + balls / maxBall * 650
  const y = (value: number) => 235 - value / maxValue * 210
  return <section className="space-y-4 rounded-xl border border-edge bg-card p-4" aria-label="Match statistics">
    <h2 className="text-lg font-black text-pine-900">Match statistics</h2>
    <p className="text-xs text-slate-500">Provider-published over-end observations. Manhattan shows runs in each supplied over; run rate is cumulative runs per six legal balls; worm shows cumulative runs. Missing overs are not filled.</p>
    <div className="flex flex-wrap gap-2">{(Object.keys(names) as Metric[]).map(m => <button key={m} type="button" aria-pressed={metric === m} className={`rounded border px-3 py-2 text-xs ${metric === m ? 'bg-pine-900 text-white' : 'border-edge'}`} onClick={() => setMetric(m)}>{names[m]}</button>)}
      <label className="text-xs">Innings <select className="rounded border border-edge p-2" value={selected} onChange={e => setSelected(e.target.value)}><option value="all">Compare all</option>{q.data?.innings.map(i => <option key={i.inningsId} value={i.inningsId}>{i.team} · innings {i.inningsId}</option>)}</select></label>
    </div>
    {q.isPending && q.fetchStatus !== 'idle' ? <p role="status" className="text-sm">Fetching over-by-over statistics…</p> : null}
    {q.isError ? <p className="text-sm">Statistics are temporarily unavailable. The API may not yet have this feature. <button className="underline" onClick={() => q.refetch()}>Retry</button></p> : null}
    {!points.length && !q.isFetching && !q.isError ? <p className="text-sm">No verified per-over data supplied for this match. No chart has been invented.</p> : null}
    {points.length ? <>
      <div className="flex flex-wrap gap-3 text-xs">{series.map((inn,i) => <span key={inn.inningsId} style={{ color: colors[i % colors.length] }}>{inn.team} · innings {inn.inningsId}</span>)}</div>
      <svg viewBox="0 0 730 280" role="img" aria-label={`${names[metric]} by innings; detailed values in the table below`} className="w-full">
        <path d="M45 20V235H705" fill="none" stroke="#80968b" />
        {[0,0.5,1].map(f => <g key={f}><line x1={45} x2={705} y1={y(maxValue*f)} y2={y(maxValue*f)} stroke="#dce6df" /><text x={40} y={y(maxValue*f)+4} textAnchor="end" fontSize={11}>{(maxValue*f).toFixed(metric === 'rate' ? 1 : 0)}</text></g>)}
        <text x={370} y={272} fontSize={12}>Overs</text><text x={695} y={254} textAnchor="end" fontSize={11}>{(maxBall / 6).toFixed(1)}</text>
        {series.map((inn,i) => <g key={inn.inningsId} fill={colors[i % colors.length]} stroke={colors[i % colors.length]}>
          {inn.points.map((p,index) => {
            const label = `${inn.team}, over ${p.over}: ${p.overRuns} runs, ${p.overWickets} wickets; total ${p.runs}/${p.wickets}, run rate ${(p.runs*6/p.legalBalls).toFixed(2)}`
            const previous = inn.points[index-1]
            return <g key={p.legalBalls}>
              {metric !== 'manhattan' && previous && p.legalBalls-previous.legalBalls <= 6 ? <line x1={x(previous.legalBalls)} y1={y(metricValue(previous, metric))} x2={x(p.legalBalls)} y2={y(metricValue(p, metric))} strokeWidth={2} /> : null}
              {metric === 'manhattan' ? <rect x={x(p.legalBalls)-5 + i*4} y={y(metricValue(p, metric))} width={Math.max(2,Math.min(8,500/Math.max(1,inn.points.length)/Math.max(1,series.length)))} height={235-y(metricValue(p, metric))} tabIndex={0} aria-label={label}><title>{label}</title></rect> : <circle cx={x(p.legalBalls)} cy={y(metricValue(p, metric))} r={p.overWickets ? 4 : 2.5} tabIndex={0} aria-label={label}><title>{label}</title></circle>}
            </g>
          })}
        </g>)}
      </svg>
      <details><summary className="cursor-pointer text-xs font-bold">Accessible data table / exact values</summary><div className="max-h-80 overflow-auto"><table className="w-full text-left text-xs"><thead><tr>{['Innings','Over','Runs in over','Wickets in over','Total','Run rate'].map(h=><th className="p-2" key={h}>{h}</th>)}</tr></thead><tbody>{series.flatMap(inn=>inn.points.map(p=><tr key={`${inn.inningsId}:${p.legalBalls}`}><td className="p-2">{inn.team}</td><td>{p.over}</td><td>{p.overRuns}</td><td>{p.overWickets}</td><td>{p.runs}/{p.wickets}</td><td>{(p.runs*6/p.legalBalls).toFixed(2)}</td></tr>))}</tbody></table></div></details>
    </> : null}
    {q.data?.coverage ? <p className="text-xs text-slate-500">{q.data.coverage}</p> : null}
    {q.data?.sourceUrl ? <a className="text-xs underline" href={q.data.sourceUrl} target="_blank" rel="noopener noreferrer">Source: published over observations ↗</a> : null}
    <PlayerStatistics scorecard={scorecard} provider={match.provider} />
    <h3 className="font-bold">Scoring breakdown and partnerships</h3>
    {scorecard?.innings.map(inn => {
      const fours = scorecard.coverageLevel === 'full' && inn.batsmen.every(b => b.fours !== null) ? inn.batsmen.reduce((n,b)=>n+(b.fours || 0),0) : null
      const sixes = scorecard.coverageLevel === 'full' && inn.batsmen.every(b => b.sixes !== null) ? inn.batsmen.reduce((n,b)=>n+(b.sixes || 0),0) : null
      return <div className="rounded border border-edge p-3" key={inn.inningsId}><h4 className="text-sm font-bold">{inn.team} · innings {inn.inningsId}</h4><p className="my-2 text-xs">Fours: {inn.batsmen.length ? fours ?? 'Not supplied' : 'Not supplied'} · Sixes: {inn.batsmen.length ? sixes ?? 'Not supplied' : 'Not supplied'} · Extras: {inn.extras?.total ?? 'Not supplied'}</p><Partnerships rows={inn.partnerships} /></div>
    })}
    <details className="text-xs text-slate-500"><summary className="cursor-pointer">Additional chart availability</summary><p className="mt-2">Wagon wheel, shot control and pitch maps: not supplied for this match.</p></details>
  </section>
}
