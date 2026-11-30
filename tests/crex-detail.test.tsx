// @vitest-environment jsdom
import {afterEach,expect,it,vi} from 'vitest'
import {render,screen,cleanup} from '@testing-library/react'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import {MatchCenter} from '@/components/match/MatchCenter'
import {normalizeScorecard} from '@/lib/api/normalize'
vi.mock('next/navigation',()=>({useRouter:()=>({replace:vi.fn()})}))
afterEach(()=>{cleanup();localStorage.clear()})
it('loads CREX scorecard without an ESPN league and does not alias CREX players to ESPN',async()=>{
 const calls:string[]=[]
 const match={matchId:'1415',source:'crex',team1:{name:'Baroda',short:'BRD'},team2:{name:'Delhi',short:'DEL'},scores:[],detail:'/crex/match/1415',scorecard:'/crex/match/1415/scorecard',commentary:'/crex/match/1415/commentary',category:'live',live:true}
 vi.stubGlobal('fetch',vi.fn(async(input:unknown)=>{
  const url=String(input);calls.push(url)
  const result=url.includes('/scorecard')?{matchId:'1415',innings:[{team:'Delhi',batsmen:[{id:'7JE',name:'Yash Dhull',runs:50,balls:35}],bowlers:[]}]}:url.includes('/crex/match/')?{match}: {matches:[match]}
  return new Response(JSON.stringify({success:true,result}),{status:200})
 }))
 const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}})
 const view=render(<QueryClientProvider client={client}><MatchCenter provider="crex" matchId="1415" league={null} date={null} tab="scorecard" /></QueryClientProvider>)
 await screen.findByText('Yash Dhull')
 expect(calls.some(url=>url==='/api/cricket/crex/match/1415/scorecard')).toBe(true)
 expect(screen.queryByRole('link',{name:/Yash Dhull/})).toBeNull()
 view.unmount();client.clear()
})
it('accepts extras and wicket rows in the shared normalized schema',()=>{
 const view=normalizeScorecard({success:true,result:{matchId:'1415',innings:[{team:'Delhi',batsmen:[],bowlers:[],extras:{total:1,wides:1},fallOfWickets:[{wicketNumber:1,runs:38,overs:'4.4',batsman:{id:'7AR',name:'Priyansh Arya'}}]}]}})
 expect(view.innings[0]?.fallOfWickets?.[0]).toMatchObject({batsmanName:'Priyansh Arya',runs:38})
})
