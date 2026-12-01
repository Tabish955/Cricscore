// @vitest-environment jsdom
import {it,expect,vi,afterEach} from 'vitest'
import {render,screen,waitFor,fireEvent,cleanup} from '@testing-library/react'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import {MatchCard} from '@/components/MatchCard'
import {IndependentArchive} from '@/components/IndependentArchive'
import {WinProbability} from '@/components/match/WinProbability'
import {ChaseEquation,chaseEquation} from '@/components/match/ChaseEquation'
import {normalizeMatch} from '@/lib/api/normalize'
afterEach(()=>{cleanup();vi.unstubAllGlobals()})
const match=normalizeMatch({matchId:'1',source:'cricbuzz-modern',live:true,category:'live',state:'In Progress',format:'T20',team1:{id:'1',name:'A'},team2:{id:'2',name:'B'},scores:[{inningsId:2,teamId:'2',team:'B',score:'100/2',overs:'15',target:151,ballLimit:120}]})!
function wrap(ui:React.ReactNode){const c=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}});return render(<QueryClientProvider client={c}>{ui}</QueryClientProvider>)}
it('renders records inside the archive with no data-download anchors',async()=>{
 vi.stubGlobal('fetch',vi.fn(async(url:unknown)=>new Response(JSON.stringify({success:true,result:String(url).includes('/cricsheet/')?{total:1,hasNext:false,matches:[{matchId:'99',teams:['Alpha','Beta'],dates:['2024-01-01'],format:'T20',venue:'Park',city:null,result:'Alpha won',eliminator:null,bowlOut:null,playerOfMatch:['Player'],toss:null,innings:[{inningsId:1,team:'Alpha',runs:120,wickets:4,overs:'20.0',superOver:false,overHistory:[{over:1,runs:6,wickets:0,total:6}]}]}]}:{datasets:[{id:'etpl',name:'European T20',gender:'men',downloadUrl:'https://cricsheet.org/downloads/etpl_json.zip'}]}}))))
 const v=wrap(<IndependentArchive/>);await waitFor(()=>expect(screen.getByRole('option',{name:'European T20 · men'})).toBeTruthy());fireEvent.change(screen.getByLabelText('Independent archive collection'),{target:{value:'etpl'}});await waitFor(()=>expect(screen.getByText('Alpha vs Beta')).toBeTruthy());expect(v.container.querySelector('a[href$=".zip"]')).toBeNull();expect(screen.getByText('120/4')).toBeTruthy();fireEvent.click(screen.getByText('Match insights & scoring progression'));expect(screen.getByText('Player of the match: Player')).toBeTruthy()
})
it('renders provider percentages including draw and never invents a previsit graph',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify({success:true,result:{matchId:'1',current:{teams:[{id:'2',name:'B',percent:60},{id:'1',name:'A',percent:30}],drawPercent:10,over:15,sourceUpdatedAt:null}},meta:{source:{fetchedAt:'2024-01-01T12:00:00Z'}}}))))
 wrap(<WinProbability match={match}/>);await waitFor(()=>expect(screen.getByText('60.0%')).toBeTruthy());expect(screen.getByText('10.0%')).toBeTruthy();expect(screen.getByText(/Waiting for another observation/)).toBeTruthy();expect(screen.queryByRole('img')).toBeNull()
})
it('shows a clear unavailable state for unpublished probabilities',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify({success:true,result:{matchId:'1',current:null}}))))
 wrap(<WinProbability match={match}/>);await waitFor(()=>expect(screen.getByText(/No estimate has been substituted/)).toBeTruthy());expect(screen.queryByText('50.0%')).toBeNull()
})
it('chase scenario uses published ball allowance and target, not a probability heuristic',()=>{
 expect(chaseEquation(match)).toEqual({runs:51,balls:30,wickets:8});render(<ChaseEquation match={match}/>);expect(screen.getByText('51 runs · 30 balls')).toBeTruthy();fireEvent.change(screen.getByLabelText('Hypothetical next over runs'),{target:{value:'12'}});expect(screen.getByText(/39 from 24 balls/)).toBeTruthy();expect(chaseEquation({...match,live:false})).toBeNull();expect(chaseEquation({...match,scores:[]})).toBeNull()
})
it('draws only collected observations and exposes keyboard selection',async()=>{
 const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}})
 vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify({success:true,result:{matchId:'1',current:{teams:[{id:'1',name:'A',percent:30},{id:'2',name:'B',percent:70}],drawPercent:0,over:1,sourceUpdatedAt:null}},meta:{source:{fetchedAt:'2024-01-01T12:00:00Z'}}}))))
 render(<QueryClientProvider client={client}><WinProbability match={match}/></QueryClientProvider>);await waitFor(()=>expect(screen.getByText('30.0%')).toBeTruthy())
 client.setQueryData(['win-probability',match.key,null,'1:2'],{current:{teams:[{id:'1',name:'A',percent:40},{id:'2',name:'B',percent:60}],drawPercent:0,over:2,sourceUpdatedAt:null},at:'2024-01-01T12:00:20Z'})
 await waitFor(()=>expect(screen.getByRole('img',{name:'Win probability observations since opening this match'})).toBeTruthy());expect(screen.getByText(/Momentum watch: A up 10.0/)).toBeTruthy();fireEvent.change(screen.getByLabelText('Explore probability observations'),{target:{value:'0'}});expect(screen.getByText('30.0%')).toBeTruthy();fireEvent.click(screen.getByText('Return to latest'));expect(screen.getByText('40.0%')).toBeTruthy()
})
it('waits for delayed team identities before fetching probability and recovers immediately on arrival',async()=>{
 const fetcher=vi.fn(async()=>new Response(JSON.stringify({success:true,result:{matchId:'1',current:{teams:[{id:'1',name:'A',percent:40},{id:'2',name:'B',percent:60}],drawPercent:0,over:1,sourceUpdatedAt:null}}})))
 vi.stubGlobal('fetch',fetcher)
 const c=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}})
 const view=(m:typeof match)=><QueryClientProvider client={c}><WinProbability match={m}/></QueryClientProvider>
 const v=render(view({...match,live:false,team1:null,team2:null}));await new Promise(r=>setTimeout(r,40));expect(fetcher).not.toHaveBeenCalled();v.rerender(view({...match,live:false}));await waitFor(()=>expect(screen.getByText('60.0%')).toBeTruthy())
})

it('shows published percentages on live match cards, not only inside the match centre',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify({success:true,result:{matchId:'1',current:{sourceProvider:'cricinfo',teams:[{id:'1',name:'A',percent:38.27},{id:'2',name:'B',percent:61.73}],drawPercent:0,over:14,sourceUpdatedAt:null,complementDerived:true}}}))))
 wrap(<MatchCard match={match}/>);await waitFor(()=>expect(screen.getByLabelText('Win probability summary').textContent).toContain('61.7%'));expect(screen.getByLabelText('Win probability summary').textContent).toContain('ESPNcricinfo')
})
