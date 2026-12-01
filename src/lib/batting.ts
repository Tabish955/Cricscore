import type {MatchView} from '@/lib/api/normalize'
export function isBatting(match:MatchView,team:MatchView['team1']):boolean {
 if(!team?.id || !match.live || match.badge === 'result' || /break|stump|lunch|tea\b|rain|delay|abandon|complete|result|drawn|won\b/i.test(`${match.state} ${match.stateTitle} ${match.status}`))return false
 return !!match.battingTeamId && match.battingTeamId === team.id && [match.team1,match.team2].filter(t=>t?.id===team.id).length===1
}
