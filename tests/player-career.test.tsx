// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { CareerProfileContent, parseCareerProfile, PlayerCareer } from '@/components/PlayerCareer'
import { PlayerObserved } from '@/components/PlayerObserved'
import { checkUpstreamPath } from '@/lib/api/allowlist'
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const payload = () => ({ success: true, result: { player: {
  provider: 'espn', playerId: '300631', name: 'Kusal Perera', personalInfo: { birthDate: '1990-08-17', role: 'Wicketkeeper batter' },
  biography: 'Synthetic test biography. <script>bad()</script>', careerStats: { batting: { title: 'Batting Career Summary', formats: [{ format: 'Test', statistics: { Runs: '0', Average: null } }] }, bowling: null },
  careerSourceUrl: 'https://www.cricbuzz.com/profiles/8116/kusal-perera', careerPlayerId: '8116', careerProvider: 'cricbuzz', careerCoverage: 'Provider totals may lag.',
} } })
it('preserves zero, missing values and escaped attributed biography', () => {
  const { container } = render(<CareerProfileContent profile={parseCareerProfile(payload(), '300631')} />)
  expect(screen.getByText('0')).toBeTruthy(); expect(screen.getByText('—')).toBeTruthy()
  expect(screen.getByText(/Synthetic test biography/).textContent).toContain('<script>')
  expect(container.querySelector('script')).toBeNull()
  expect(screen.getByRole('link', { name: /Source: Cricbuzz/ }).getAttribute('href')).toContain('/8116/')
})
it('rejects mismatched ESPN IDs and namespaces', () => {
  expect(() => parseCareerProfile(payload(), '253802')).toThrow(/identity/)
  const raw = payload(); raw.result.player.provider = 'cb'
  expect(() => parseCareerProfile(raw, '300631')).toThrow()
})
it('drops career data with unsafe or conflicting source URLs', () => {
  for (const url of ['javascript:alert(1)', 'https://evil.test/profiles/8116/kusal-perera', 'https://www.cricbuzz.com/profiles/265/ms-dhoni']) {
    const raw = payload(); raw.result.player.careerSourceUrl = url
    const p = parseCareerProfile(raw, '300631'); expect(p.biography).toBeNull(); expect(p.careerStats.batting).toBeNull()
  }
})
it('allowlists only bounded numeric ESPN profile paths', () => {
  expect(checkUpstreamPath('espn/player/300631', '').ok).toBe(true)
  for (const path of ['espn/player/0', 'espn/player/abc', 'cb/player/300631', 'espn/player/300631/bio']) expect(checkUpstreamPath(path, '').ok).toBe(false)
})
it('loads profile independently when match context is absent and removes obsolete notice', async () => {
  const fetcher = vi.fn().mockImplementation(async()=>new Response(JSON.stringify(payload()), { status: 200 })); vi.stubGlobal('fetch', fetcher)
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } })
  const view = render(<QueryClientProvider client={client}><PlayerObserved provider="espn" playerId="300631" name="Kusal Perera" matchId="" league="" date="" /></QueryClientProvider>)
  expect(await screen.findByText('Read biography from Cricbuzz')).toBeTruthy()
  expect(screen.queryByText(/does not currently request biography/)).toBeNull()
  expect(fetcher).toHaveBeenCalledWith('/api/cricket/espn/player/300631', expect.objectContaining({ cache: 'no-store' }))
  expect(fetcher).toHaveBeenCalledTimes(2); view.unmount(); client.clear()
})
it('unsupported providers do not send profile requests', () => {
  const fetcher = vi.fn(); vi.stubGlobal('fetch', fetcher)
  const client = new QueryClient(); const view = render(<QueryClientProvider client={client}><PlayerCareer provider="cb" playerId="300631" /></QueryClientProvider>)
  expect(fetcher).not.toHaveBeenCalled(); view.unmount(); client.clear()
})

it('renders a verified portrait even without career coverage', () => {
  const raw = { ...payload().result.player, imageUrl: 'https://static.cricbuzz.com/a/img/v1/i1/c847150/kusal-perera.jpg', careerSourceUrl: null }
  const p = parseCareerProfile({ success: true, result: { player: raw } }, '300631')
  const { container } = render(<CareerProfileContent profile={p} />)
  expect(p.biography).toBeNull()
  expect(container.querySelector('img')?.getAttribute('src')).toContain('/api/team-logo/feed?u=')
})
it('rejects unsafe portrait sources', () => {
  for (const imageUrl of ['https://evil.test/photo.jpg', 'http://static.cricbuzz.com/a.jpg', 'https://user@static.cricbuzz.com/a.jpg']) {
    expect(parseCareerProfile({ success: true, result: { player: { ...payload().result.player, imageUrl } } }, '300631').imageUrl).toBeNull()
  }
})
it('accepts Cricinfo biography and teams without a Cricbuzz career source', () => {
  const raw = { ...payload().result.player, careerSourceUrl: null, biographyProvider: 'cricinfo', biographySourceUrl: 'https://www.cricinfo.com/cricketers/kusal-perera-300631', teams: [{ provider: 'espn', id: '8', name: 'Sri Lanka', status: 'unspecified', sourceUrl: 'https://www.cricinfo.com/cricketers/kusal-perera-300631' }] }
  const p = parseCareerProfile({ success: true, result: { player: raw } }, '300631')
  expect(p.biography).toBeTruthy(); expect(p.careerStats.batting).toBeNull()
  render(<CareerProfileContent profile={p} />)
  expect(screen.getByText('Read biography from Cricinfo')).toBeTruthy()
  expect(screen.getByText('Sri Lanka')).toBeTruthy()
})
it('does not accept another Cricinfo player biography', () => {
  const raw = { ...payload().result.player, careerSourceUrl: null, biographyProvider: 'cricinfo', biographySourceUrl: 'https://www.cricinfo.com/cricketers/other-999' }
  expect(parseCareerProfile({ success: true, result: { player: raw } }, '300631').biography).toBeNull()
})
it('accepts attributed Cricbuzz team names without inventing provider IDs', () => {
  const raw = { ...payload(), result: { player: { ...payload().result.player, teams: [{ provider: 'cb', id: null, name: 'Delhi', status: 'unspecified', sourceUrl: 'https://www.cricbuzz.com/profiles/8116/kusal-perera' }] } } }
  const p = parseCareerProfile(raw, '300631')
  expect(p.teams).toHaveLength(1)
  expect(p.teams?.[0]?.id).toBeNull()
  raw.result.player.teams[0]!.sourceUrl = 'https://evil.test/'
  expect(parseCareerProfile(raw, '300631').teams).toHaveLength(0)
})
it('renders cached lightweight identity while career lookup is still pending', async()=>{
  vi.stubGlobal('fetch',vi.fn((url:string)=>url.endsWith('/summary') ? Promise.resolve(new Response(JSON.stringify(payload()))) : new Promise(()=>{})))
  const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}})
  const view=render(<QueryClientProvider client={client}><PlayerCareer provider="espn" playerId="300631" /></QueryClientProvider>)
  expect(await screen.findByText('Loading biography and career statistics…')).toBeTruthy()
  expect(screen.getAllByText(/Kusal Perera/).length).toBeGreaterThan(0)
  view.unmount();client.clear()
})
