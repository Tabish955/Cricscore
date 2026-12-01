// @vitest-environment jsdom
import {expect,it,afterEach} from 'vitest'
import {render,cleanup,screen} from '@testing-library/react'
import {MatchCard} from '@/components/MatchCard'
import {normalizeMatchDetail} from '@/lib/api/normalize'
afterEach(cleanup)
it('keeps Test innings together under their team without repeating them as unmatched rows',()=>{
 const match=normalizeMatchDetail({success:true,result:{match:{matchId:'1',detail:'/cb/match/1',team1:{id:'a',name:'South Africa'},team2:{id:'b',name:'Bangladesh'},scores:[{teamId:'a',team:'South Africa',inningsId:1,score:'575/6',overs:'144',declared:true},{teamId:'a',team:'South Africa',inningsId:3,score:'123/4',overs:'31'}]}}})!
 const {container}=render(<MatchCard match={match} />)
 expect(screen.getByText('South Africa')).toBeTruthy()
 expect(container.textContent?.match(/575\/6/g)).toHaveLength(1)
 expect(container.textContent?.match(/123\/4/g)).toHaveLength(1)
 const score=container.querySelector('.score-flash')!
 expect(score.className).toContain('col-span-2')
 expect(score.className).not.toContain('whitespace-nowrap')
})
