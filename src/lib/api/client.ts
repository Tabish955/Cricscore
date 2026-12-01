/**
 * Browser-side data access. Everything goes through the same-origin proxy at
 * `/api/cricket/...`; the browser never calls the upstream host and never needs
 * a key. Fetch links supplied by the API itself via `toProxyUrl()` – they are
 * validated against the allowlist before they become requests.
 */
import {
  normalizeListPayload,
  normalizeMatchDetail,
  normalizeScorecard,
  normalizeCommentary,
  normalizeSquads,
  normalizeSeriesMatches,
  normalizeStandings,
  normalizeSportskeedaStandings,
  normalizeSearch,
  type ListOutcome,
  type MatchView,
  type ScorecardView,
  type CommentaryPageView,
  type SquadsView,
  type SeriesMatchesView,
  type StandingsView,
  type SportskeedaStandingsView,
  type SearchHitView,
} from './normalize'
import { toProxyUrl } from './allowlist'
import { SPORTSKEEDA_SLUG_RE } from '@/lib/sportskeeda'
export class ApiError extends Error {
  readonly status: number | null
  constructor(message: string, status: number | null = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export interface Fetched<T> {
  data: T
  /** Wall-clock time of the last successful fetch from the website's perspective. */
  fetchedAtMs: number
}

async function proxyGet(proxyUrl: string, signal?: AbortSignal): Promise<unknown> {
  if (!/^\/api\/cricket\//.test(proxyUrl)) {
    throw new ApiError('Refusing to fetch a non-proxy URL.')
  }
  const timeout = AbortSignal.timeout(20_000)
  const requestSignal = signal ? AbortSignal.any([signal, timeout]) : timeout
  const res = await fetch(proxyUrl, { cache: 'no-store', signal: requestSignal }).catch(error => {
    if (timeout.aborted) throw new ApiError('The cricket service took longer than 20 seconds. Please retry.', 504)
    throw error
  })
  let body: unknown = null
  try {
    body = await res.json()
  } catch {
    body = null
  }
  if (!res.ok) {
    const message = body && typeof body === 'object' ? (body as {error?:{message?:string}|string}).error : null
    const reason = typeof message === 'string' ? message : message?.message
    throw new ApiError(`${reason || 'Could not load cricket data'} (HTTP ${res.status}). Request: ${proxyUrl}. Please share this request if retry fails.`, res.status)
  }
  if (body && typeof body === 'object' && (body as Record<string, unknown>).success === false) {
    throw new ApiError('Cricket data is temporarily unavailable. Please try again.', res.status)
  }
  return body
}

export async function fetchList(kind: 'live' | 'recent' | 'upcoming', signal?: AbortSignal): Promise<Fetched<ListOutcome>> {
  const json = await proxyGet(`/api/cricket/matches/${kind}`, signal)
  return { data: normalizeListPayload(json, kind), fetchedAtMs: Date.now() }
}

export async function fetchMatchDetail(
  match: MatchView,
  signal?: AbortSignal,
): Promise<Fetched<MatchView | null>> {
  const proxy = toProxyUrl(match.links.detail)
  if (!proxy) throw new ApiError('No detail endpoint is available for this match.')
  const json = await proxyGet(proxy, signal)
  const detail = normalizeMatchDetail(json)
  if (!detail) throw new ApiError('The match information response could not be read. Please retry.')
  return { data: normalizeMatchDetail(json, match), fetchedAtMs: Date.now() }
}

export async function fetchScorecard(match: MatchView, signal?: AbortSignal): Promise<Fetched<ScorecardView>> {
  const proxy = toProxyUrl(match.links.scorecard)
  if (!proxy) throw new ApiError('No scorecard endpoint is available for this match.')
  const json = await proxyGet(proxy, signal)
  return { data: normalizeScorecard(json), fetchedAtMs: Date.now() }
}

export async function fetchCommentaryPage(
  match: MatchView,
  page: number,
  signal?: AbortSignal,
): Promise<Fetched<CommentaryPageView>> {
  const proxy = toProxyUrl(match.links.commentary)
  if (!proxy) throw new ApiError('No commentary endpoint is available for this match.')
  const target = proxy.includes('?') ? `${proxy}&page=${page}` : `${proxy}?page=${page}`
  const json = await proxyGet(target, signal)
  return { data: normalizeCommentary(json), fetchedAtMs: Date.now() }
}

export async function fetchSquads(match: MatchView, signal?: AbortSignal): Promise<Fetched<SquadsView>> {
  const proxy = toProxyUrl(match.links.squads)
  if (!proxy) throw new ApiError('No squads endpoint is available for this match.')
  const json = await proxyGet(proxy, signal)
  return { data: normalizeSquads(json), fetchedAtMs: Date.now() }
}

export async function fetchSeriesMatches(leagueId: string, date: string, signal?: AbortSignal): Promise<Fetched<SeriesMatchesView>> {
  if (!/^\d{1,12}$/.test(leagueId) || !/^\d{8}$/.test(date)) {
    throw new ApiError('A numeric league id and a YYYYMMDD date are required.')
  }
  const json = await proxyGet(`/api/cricket/espn/series/${leagueId}/matches?date=${date}`, signal)
  return { data: normalizeSeriesMatches(json, leagueId, date), fetchedAtMs: Date.now() }
}

/**
 * Experimental Sportskeeda secondary standings source.
 * Only call with a slug from VERIFIED_SPORTSKEEDA_MAPPINGS after the backend
 * route ships. Throws otherwise – callers must degrade this source only.
 */
export async function fetchSportskeedaStandings(slug: string, signal?: AbortSignal): Promise<Fetched<SportskeedaStandingsView>> {
  if (!SPORTSKEEDA_SLUG_RE.test(slug)) {
    throw new ApiError('Invalid Sportskeeda series slug.')
  }
  const json = await proxyGet(`/api/cricket/sportskeeda/series/${slug}/points-table`, signal)
  return { data: normalizeSportskeedaStandings(json), fetchedAtMs: Date.now() }
}

export async function fetchStandings(leagueId: string, signal?: AbortSignal, season?: string): Promise<Fetched<StandingsView>> {
  if (!/^\d{1,12}$/.test(leagueId)) throw new ApiError('A numeric league id is required.')
  const json = await proxyGet(`/api/cricket/espn/standings/${leagueId}${season ? `?season=${season}` : ''}`, signal)
  return { data: normalizeStandings(json), fetchedAtMs: Date.now() }
}

export async function fetchServerSearch(query: string, signal?: AbortSignal): Promise<Fetched<SearchHitView[]>> {
  const trimmed = query.trim()
  if (!trimmed) return { data: [], fetchedAtMs: Date.now() }
  const json = await proxyGet(`/api/cricket/cb/search?q=${encodeURIComponent(trimmed)}`, signal)
  const hits = normalizeSearch(json)
  return { data: hits, fetchedAtMs: Date.now() }
}

export interface DiagnosticsOutcome {
  ok: boolean
  status: number | null
  body: unknown
  fetchedAtMs: number
}

export async function fetchDiagnostics(kind: 'health' | 'sources/status'): Promise<DiagnosticsOutcome> {
  const res = await fetch(`/api/cricket/${kind}`, { cache: 'no-store' })
  let body: unknown = null
  try {
    body = await res.json()
  } catch {
    body = null
  }
  return { ok: res.ok, status: res.status, body, fetchedAtMs: Date.now() }
}
