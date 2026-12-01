import {expect,it} from 'vitest'
import {normalizeMatchDetail} from '@/lib/api/normalize'
it('preserves enriched venue data when Cricbuzz has legacy toss and officials',()=>{
 const result=normalizeMatchDetail({success:true,result:{match:{matchId:'155815',detail:'/cb/match/155815',team1:{id:'1356',name:'India Women U19'},team2:{id:'1398',name:'England Women U19'},scores:[],venue:{ground:'CB Patel International Cricket Stadium',city:'Surat',country:'India'},toss:{winner:'India Women U19',decision:'bat'},officials:{umpire1:'Primary umpire',umpire3:'TV umpire'}}}})
 expect(result?.venueCity).toBe('Surat')
 expect(result?.toss).toEqual({winnerTeamId:'1356',choice:'bat'})
 expect(result?.officials?.umpires).toEqual(['Primary umpire'])
})
it('incomplete toss does not discard otherwise valid match information',()=>{
 const result=normalizeMatchDetail({success:true,result:{match:{matchId:'155815',detail:'/cb/match/155815',venue:{city:'Surat'},toss:{winner:'',decision:''}}}})
 expect(result?.venueCity).toBe('Surat');expect(result?.toss).toBeNull()
})
