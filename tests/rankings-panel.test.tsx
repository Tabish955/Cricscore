// @vitest-environment jsdom
import {afterEach,expect,it,vi} from 'vitest'
import {render,screen,fireEvent,waitFor,cleanup} from '@testing-library/react'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import {RankingsPanel} from '@/components/RankingsPanel'
afterEach(()=>{cleanup();vi.unstubAllGlobals()})
it('renders real response rows for each visible category button and format',async()=>{
 const fetcher=vi.fn(async(url:string)=>{
  const category=url.split('/').at(-1)!
  return new Response(JSON.stringify({success:true,result:{formats:{test:[{id:'1',rank:1,name:`${category} Test player`,rating:100,country:'Pakistan',team:null}],odi:[{id:'2',rank:1,name:`${category} ODI player`,rating:99,country:'Pakistan',team:null}],t20:[]},coverage:'Published window',fetchedAt:'2026-11-24T00:00:00Z',sourceUrl:'https://www.cricbuzz.com'}}))
 });vi.stubGlobal('fetch',fetcher)
 const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}});const v=render(<QueryClientProvider client={client}><RankingsPanel/></QueryClientProvider>)
 for(const [label,key] of [['Teams','teams'],['Batters','batting'],['Bowlers','bowling'],['All-rounders','all-rounder']]){
  fireEvent.click(screen.getByRole('button',{name:label}));await waitFor(()=>expect(screen.getByText(`${key} Test player`)).toBeTruthy());
 }
 fireEvent.change(screen.getByRole('combobox',{name:'Rankings format'}),{target:{value:'odi'}});expect(screen.getByText('all-rounder ODI player')).toBeTruthy()
 v.unmount();client.clear()
})
