import { z } from 'zod'
import { oversToBalls } from './rates'
const count = z.number().int().nonnegative().max(100000)
const point = z.object({ over: z.string(), legalBalls: count, runs: count, wickets: count.max(10), overRuns: count, overWickets: count.max(10) })
const schema = z.object({ success: z.literal(true), result: z.object({ matchId: z.string(), sourceUrl: z.string().nullable(), coverage: z.string(), innings: z.array(z.object({ inningsId: z.number().int().positive(), team: z.string(), points: z.array(point).max(2000) })).max(8) }) })
export function parseAnalytics(raw: unknown, matchId: string) {
  const data = schema.parse(raw).result
  if (data.matchId !== matchId) throw new Error('Analytics match identity mismatch')
  if (data.sourceUrl) {
    const u = new URL(data.sourceUrl)
    const ci = ['https://www.cricinfo.com', 'https://www.espncricinfo.com'].includes(u.origin) && !u.search
      && new RegExp(`^/series/[^/]+/[^/]+-${matchId}/match-overs-comparison$`).test(u.pathname)
    const espn = u.origin === 'https://site.web.api.espn.com' && /^\/apis\/site\/v2\/sports\/cricket\/\d{1,12}\/playbyplay$/.test(u.pathname)
      && u.searchParams.get('event') === matchId && u.searchParams.get('page') === '1'
      && [...u.searchParams.keys()].every(k => ['event','page'].includes(k))
    const cb = u.origin==='https://www.cricbuzz.com' && u.pathname===`/live-cricket-scores/${matchId}` && !u.search
    if ((!ci && !espn && !cb) || u.username || u.password || u.hash) throw new Error('Invalid analytics source')
  } else if (data.innings.some(i => i.points.length)) throw new Error('Missing analytics source')
  for (const inn of data.innings) {
    inn.points.sort((a,b) => a.legalBalls-b.legalBalls)
    if (new Set(inn.points.map(p => p.legalBalls)).size !== inn.points.length || inn.points.some((p,i,a) => !p.legalBalls || oversToBalls(p.over) !== p.legalBalls || i > 0 && (p.runs < a[i-1]!.runs || p.wickets < a[i-1]!.wickets))) throw new Error('Conflicting analytics observations')
  }
  return data
}
export type Analytics = ReturnType<typeof parseAnalytics>
export type Metric = 'manhattan' | 'rate' | 'worm'
export const metricValue = (p: Analytics['innings'][number]['points'][number], metric: Metric) => metric === 'manhattan' ? p.overRuns : metric === 'rate' ? p.runs * 6 / p.legalBalls : p.runs
