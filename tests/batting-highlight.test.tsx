// @vitest-environment jsdom
import {it,expect,afterEach} from 'vitest'
import {render,screen,cleanup} from '@testing-library/react'
import {MatchCard} from '@/components/MatchCard'
import {normalizeMatch} from '@/lib/api/normalize'
import {isBatting} from '@/lib/batting'
afterEach(cleanup)
const match=normalizeMatch({matchId:'1',source:'cricbuzz-modern',live:true,category:'live',state:'In Progress',battingTeamId:'2',team1:{id:'1',name:'Bangladesh'},team2:{id:'2',name:'South Africa'},scores:[]})!
it('labels and highlights only the published batting team',()=>{
 render(<MatchCard match={match}/>);
 expect(screen.queryByText('Batting')).toBeNull()
 expect(screen.getByLabelText('South Africa, batting')).toBeTruthy()
 expect(screen.getByText('South Africa').className).toContain('font-bold')
 expect(screen.getByText('Bangladesh').className).toContain('text-slate-500')
 expect(screen.getByLabelText('South Africa, batting').className).not.toContain('border-l-4')
 expect(isBatting(match,match.team2)).toBe(true)
 expect(isBatting(match,match.team1)).toBe(false)
})
it('does not guess from score order, chase, or toss and hides completed/break labels',()=>{
 for(const changed of [{...match,battingTeamId:null},{...match,battingTeamId:'999'},{...match,live:false},{...match,state:'Innings Break'},{...match,status:'South Africa won by 6 wickets'},{...match,state:'Stumps'}])expect(isBatting(changed,changed.team2)).toBe(false)
})
