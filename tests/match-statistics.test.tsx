// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MatchStatistics } from '@/components/match/MatchStatistics'
import { normalizeMatch } from '@/lib/api/normalize'
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
it('switches graphs and exposes the exact-value table using only same-origin fetch', async () => {
  const raw = { success: true, result: { matchId: '1562356', sourceUrl: 'https://www.cricinfo.com/series/asia-cup-1562333/pakistan-a-vs-sri-lanka-a-final-1562356/match-overs-comparison', coverage: 'observed', innings: [{ inningsId: 1, team: 'Pakistan A', points: [{ over: '1', legalBalls: 6, runs: 4, wickets: 0, overRuns: 4, overWickets: 0 }] }] } }
  const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(raw))); vi.stubGlobal('fetch',fetcher)
  const match = normalizeMatch({ matchId: '1562356', source: 'espn-site', detail: '/espn/match/1562356?league=1562333' })!
  const client = new QueryClient({ defaultOptions: { queries: { retry:false, gcTime:0 } } })
  const v = render(<QueryClientProvider client={client}><MatchStatistics match={match} /></QueryClientProvider>)
  expect(await screen.findByRole('img', { name: /Manhattan by innings/ })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Worm' }))
  expect(screen.getByRole('img', { name: /Worm by innings/ })).toBeTruthy()
  expect(screen.getByRole('table').textContent).toContain('Pakistan A')
  expect(fetcher.mock.calls[0]![0]).toBe('/api/cricket/espn/match/1562356/analytics?league=1562333')
  v.unmount(); client.clear()
})
