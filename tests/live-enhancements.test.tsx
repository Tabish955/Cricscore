// @vitest-environment jsdom
import {afterEach,expect,it,vi} from 'vitest'
import {render,screen,cleanup,fireEvent,waitFor} from '@testing-library/react'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import StandingsPage from '@/app/standings/page'
import {OverStrip} from '@/components/match/OverStrip'
import {normalizeMatch} from '@/lib/api/normalize'
vi.mock('@/lib/latest-commentary',()=>({fetchLatestCommentaryItems:vi.fn()}))
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals()})
it('searches competition suggestions by name and selects a season without entering an ID',async()=>{

 const {sampleListItems}=await import('@/lib/sample/data')
 vi.stubGlobal('fetch',vi.fn(async(url:unknown)=>new Response(JSON.stringify({success:true,result:String(url).includes('/matches/')?{matches:sampleListItems.live}:{formats:{test:[],odi:[],t20:[]}}}))))
 const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}})
 const v=render(<QueryClientProvider client={client}><StandingsPage/></QueryClientProvider>)
 const search=screen.getByRole('searchbox',{name:'Search competition'})
 await waitFor(()=>expect(screen.getByRole('list',{name:'Competition suggestions'}).children.length).toBeGreaterThan(0))
 const list=screen.getByRole('list',{name:'Competition suggestions'});const button=list.querySelector('button')!
 const name=button.textContent!;fireEvent.change(search,{target:{value:name}});fireEvent.click(screen.getByRole('button',{name}))
 expect(screen.getByText('Season',{selector:'label'})).toBeTruthy()
 expect(screen.queryByText('Or enter a league id')).toBeNull()
 v.unmount();client.clear()
})
it('moves only the ball strip when a new recorded delivery arrives',async()=>{
 const {fetchLatestCommentaryItems}=await import('@/lib/latest-commentary')
 const ball=(key:string,overLabel:string)=>({key,overLabel,runs:1,event:'normal',eventRaw:'',inningsId:1,text:'Single',wicket:false})
 vi.mocked(fetchLatestCommentaryItems).mockResolvedValue([ball('a','1.1')] as never)
 const scroll=vi.fn();Object.defineProperty(HTMLElement.prototype,'scrollTo',{value:scroll,configurable:true})
 const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}})
 const match=normalizeMatch({matchId:'1',source:'espn-site',team1:{name:'A'},team2:{name:'B'}})!
 const v=render(<QueryClientProvider client={client}><OverStrip match={match} isLive={false}/></QueryClientProvider>)
 await waitFor(()=>expect(scroll).toHaveBeenCalledTimes(1))
 client.setQueryData(['over-strip',match.key],[ball('a','1.1'),ball('b','1.2')])
 await waitFor(()=>expect(scroll).toHaveBeenCalledTimes(2))
 v.unmount();client.clear()
})
