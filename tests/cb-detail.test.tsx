// @vitest-environment jsdom
import {afterEach,expect,it,vi} from 'vitest'
import {render,screen,cleanup} from '@testing-library/react'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import {MatchCenter} from '@/components/match/MatchCenter'
import {normalizeScorecard} from '@/lib/api/normalize'
vi.mock('next/navigation',()=>({useRouter:()=>({replace:vi.fn()})}))
afterEach(()=>{cleanup();localStorage.clear()})
it('loads Cricbuzz scorecard without an ESPN league and does not alias Cricbuzz players to ESPN',async()=>{
 const calls:string[]=[]
 const match={matchId:'165363',source:'cb',team1:{name:'Baroda',short:'BRD'},team2:{name:'Delhi',short:'DEL'},scores:[],detail:'/cb/match/165363',scorecard:'/cb/match/165363/scorecard',commentary:'/cb/match/165363/commentary',category:'live',live:true}
 vi.stubGlobal('fetch',vi.fn(async(input:unknown)=>{
  const url=String(input);calls.push(url)
  const result=url.includes('/scorecard')?{matchId:'165363',innings:[{team:'Delhi',batsmen:[{id:'1234',name:'Yash Dhull',runs:50,balls:35}],bowlers:[]}]}:url.includes('/cb/match/')?{match}: {matches:[match]}
  return new Response(JSON.stringify({success:true,result}),{status:200})
 }))
 const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}})
 const view=render(<QueryClientProvider client={client}><MatchCenter provider="cb" matchId="165363" league={null} date={null} tab="scorecard" /></QueryClientProvider>)
 await screen.findByText('Yash Dhull')
 expect(calls.some(url=>url==='/api/cricket/cb/match/165363/scorecard')).toBe(true)
 expect(screen.getByRole('link',{name:/Yash Dhull/}).getAttribute('href')).toContain('/players/cb/1234?')
 expect(calls.some(url=>url.includes('/espn/player/1234'))).toBe(false)
 view.unmount();client.clear()
})
it('does not silently discard the deployed nested Cricbuzz scorecard envelope',()=>{
 const payload={success:true,result:{found:true,matchId:'178611',scorecard:{matchId:'178611',innings:[{team:'Haryana Phoenix',batsmen:[{id:'1',name:'Published Batter',runs:20,balls:10}],bowlers:[]}]}}}
 expect(normalizeScorecard(payload).innings[0]?.batsmen[0]?.name).toBe('Published Batter')
})

it('shows published U19 venue and toss on a direct mobile match route without list context',async()=>{
 const match={matchId:'155815',detail:'https://cricketapi-beryl.vercel.app/cb/match/155815',team1:{id:'1356',name:'India Women U19'},team2:{id:'1398',name:'England Women U19'},venue:{ground:'CB Patel International Cricket Stadium',city:'Surat',country:'India',capacity:null},toss:{winner:'India Women U19',decision:'Batting'},series:{id:'12232',name:'England Women U19 tour of India 2026'},format:'T20',scores:[],startDate:1796128200000}
 vi.stubGlobal('fetch',vi.fn(async(input:unknown)=>new Response(JSON.stringify({success:true,result:String(input).endsWith('/155815')?{found:true,match}:{matches:[]}}),{status:200})))
 const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}})
 const view=render(<QueryClientProvider client={client}><MatchCenter provider="cb" matchId="155815" league={null} date={null} tab="overview" /></QueryClientProvider>)
 await screen.findByText('Surat')
 expect(screen.getAllByText(/CB Patel International Cricket Stadium/).length).toBeGreaterThan(0)
 expect(screen.getByText('India Women U19 elected to bat first')).toBeTruthy()
 view.unmount();client.clear()
})
