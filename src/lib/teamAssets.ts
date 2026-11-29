import type { MatchView } from '@/lib/api/normalize'
import { rememberTeamAssets } from '@/lib/storage'

/** Feed verified imageUrls into the provider:id asset registry. Never guesses URLs. */
export function teamAssetsFromMatches(matches: MatchView[]): void {
  const entries: Array<{ key: string; imageUrl: string | null }> = []
  for (const m of matches) {
    for (const t of [m.team1, m.team2]) {
      if (t?.id) entries.push({ key: `${m.provider}:${t.id}`, imageUrl: t.imageUrl })
    }
  }
  rememberTeamAssets(entries)
}

/** Only reconcile exact match/provider and unique IDs; never infer nationality. */
export function reconcileMatchAssets(detail: MatchView, list?: MatchView | null): MatchView {
  if (!list || detail.provider !== list.provider || detail.matchId !== list.matchId) return detail
  const candidates = [list.team1, list.team2].filter(t => t?.id)
  const enrich = (team: MatchView['team1']) => {
    if (!team?.id) return team
    const hits = candidates.filter(t => t!.id === team.id)
    if (hits.length !== 1) return team
    return { ...team, imageUrl: team.imageUrl ?? hits[0]!.imageUrl, flagUrl: team.flagUrl ?? hits[0]!.flagUrl }
  }
  return { ...detail, team1: enrich(detail.team1), team2: enrich(detail.team2) }
}
