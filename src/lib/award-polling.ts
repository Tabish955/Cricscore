import type { MatchView } from '@/lib/api/normalize'
/** Awards may be posted shortly after the result. Bound foreground-only retries. */
export function awaitingMatchAward(match: MatchView | null | undefined, updates: number): boolean {
  return !!match && match.badge === 'result' && !match.playerOfTheMatch.length && !match.matchAwards?.length && updates < 10
}
