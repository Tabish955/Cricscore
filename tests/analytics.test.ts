import { expect, it } from 'vitest'
import { parseAnalytics, metricValue } from '@/lib/analytics'
const payload = () => ({ success: true, result: { matchId: '1562356', sourceUrl: 'https://www.cricinfo.com/series/asia-cup-1562333/pakistan-a-vs-sri-lanka-a-final-1562356/match-overs-comparison', coverage: 'observed', innings: [{ inningsId: 1, team: 'Pakistan A', points: [{ over: '2', legalBalls: 12, runs: 13, wickets: 0, overRuns: 9, overWickets: 0 }] }] } })
it('computes each graph from the same over-end observation', () => {
  const p = parseAnalytics(payload(), '1562356').innings[0]!.points[0]!
  expect(metricValue(p, 'manhattan')).toBe(9)
  expect(metricValue(p, 'worm')).toBe(13)
  expect(metricValue(p, 'rate')).toBe(6.5)
})
it('rejects other matches, unsafe source links and conflicting overs', () => {
  expect(() => parseAnalytics(payload(), '99')).toThrow(/identity/)
  const raw = payload(); raw.result.sourceUrl = 'https://evil.test/data'
  expect(() => parseAnalytics(raw, '1562356')).toThrow()
  const duplicate = payload(); duplicate.result.innings[0]!.points.push(duplicate.result.innings[0]!.points[0]!)
  expect(() => parseAnalytics(duplicate, '1562356')).toThrow(/Conflicting/)
})
it('accepts exact ESPN published observation source and rejects another match', () => {
  const raw = { success:true, result:{matchId:'1562356',sourceUrl:'https://site.web.api.espn.com/apis/site/v2/sports/cricket/1562333/playbyplay?event=1562356&page=1',coverage:'Published snapshots',innings:[]} }
  expect(parseAnalytics(raw,'1562356').sourceUrl).toContain('playbyplay')
  raw.result.sourceUrl=raw.result.sourceUrl.replace('event=1562356','event=123')
  expect(()=>parseAnalytics(raw,'1562356')).toThrow(/source/)
})
