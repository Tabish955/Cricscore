// @vitest-environment jsdom
import {it,expect,afterEach} from 'vitest'
import {render,screen,cleanup} from '@testing-library/react'
import {MatchAwards,awardPlayers} from '@/components/match/MatchAwards'
import {normalizeMatchDetail,normalizeScorecard} from '@/lib/api/normalize'
afterEach(cleanup)
const match=normalizeMatchDetail({success:true,result:{match:{matchId:'10',detail:'/cb/match/10',playerOfTheMatch:['Published Winner'],matchAwards:[{playerId:'123',name:'Published Winner'}]}}})!
const scorecard=normalizeScorecard({success:true,result:{innings:[{team:'Team',inningsId:1,batsmen:[{id:'123',name:'Published Winner',runs:75,balls:42}],bowlers:[{id:'123',name:'Published Winner',wickets:3,runs:20,overs:'4'}]}]}})
it('renders published award, innings performance and same-provider profile link',()=>{
 render(<MatchAwards match={match} scorecard={scorecard}/>)
 expect(screen.getByText('Published Winner')).toBeTruthy()
 expect(screen.getByText(/75 runs off 42 balls/)).toBeTruthy()
 expect(screen.getByText(/3\/20 in 4 overs/)).toBeTruthy()
 expect(screen.getByRole('link').getAttribute('href')).toContain('/players/cb/123?')
})
it('does not infer an award from the highest score',()=>{
 expect(awardPlayers({...match,matchAwards:[],playerOfTheMatch:[]},scorecard)).toEqual([])
})
it('does not link ambiguous same-name players or invent missing performance',()=>{
 const namesOnly={...match,matchAwards:[],playerOfTheMatch:['Published Winner']}
 const duplicate={...scorecard,innings:scorecard.innings.map(i=>({...i,batsmen:[...i.batsmen,{...i.batsmen[0]!,id:'999'}]}))}
 expect(awardPlayers(namesOnly,duplicate)[0]?.playerId).toBeNull()
 render(<MatchAwards match={namesOnly}/>)
 expect(screen.queryByRole('link')).toBeNull()
 expect(screen.getByText('Performance details unavailable')).toBeTruthy()
})
it('briefly retries completed matches awaiting a published award, then stops',async()=>{
 const {awaitingMatchAward}=await import('@/lib/award-polling')
 const completed={...match,badge:'result' as const,matchAwards:[],playerOfTheMatch:[]}
 expect(awaitingMatchAward(completed,1)).toBe(true)
 expect(awaitingMatchAward(completed,10)).toBe(false)
 expect(awaitingMatchAward({...match,badge:'result'},1)).toBe(false)
 expect(awaitingMatchAward({...completed,badge:'upcoming'},1)).toBe(false)
})
