// @vitest-environment jsdom
import {afterEach,expect,it,vi} from 'vitest'
import {cleanup,render,screen} from '@testing-library/react'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import {fireEvent,waitFor} from '@testing-library/react'
import HomePage from '@/app/page'
import {CareerProfileContent,parseCareerProfile} from '@/components/PlayerCareer'
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals()})
it('keeps matchday tabs, competition filtering and clear action operational',async()=>{
 const {sampleListItems}=await import('@/lib/sample/data')
 vi.stubGlobal('fetch',vi.fn(async (url:unknown)=>new Response(JSON.stringify({success:true,result:{matches:sampleListItems[String(url).split('/').pop() as 'live'|'recent'|'upcoming'] ?? []}}))))
 const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}})
 const view=render(<QueryClientProvider client={client}><HomePage /></QueryClientProvider>)
 expect(screen.getByRole('heading',{name:'The matchday desk'})).toBeTruthy()
 await screen.findByRole('heading',{name:'Around the grounds'})
 expect(screen.queryByRole('heading',{name:'In focus'})).toBeNull()
 expect(document.querySelectorAll('article.match-card').length).toBeGreaterThan(0)
 expect(screen.getByRole('button',{name:/All competitions/})).toBeTruthy()
 fireEvent.click(screen.getByRole('tab',{name:/Results/}))
 await screen.findByRole('heading',{name:'The results board'})
 fireEvent.click(screen.getByRole('tab',{name:/Fixtures/}))
 await screen.findByRole('heading',{name:'Coming up'})
 fireEvent.change(screen.getByRole('searchbox'),{target:{value:'nothing-matches-this'}})
 await waitFor(()=>expect(screen.getByText('Nothing matches these filters')).toBeTruthy())
 fireEvent.click(screen.getAllByRole('button',{name:'Clear filters'})[0]!)
 await screen.findByRole('heading',{name:'Coming up'})
 view.unmount();client.clear()
})
it('retains verified biography links without exposing extraction plumbing in visible copy',()=>{
 const profile=parseCareerProfile({success:true,result:{player:{provider:'espn',playerId:'300631',name:'Kusal Perera',personalInfo:{},biography:'Biography text.',biographyProvider:'cricinfo',biographySourceUrl:'https://www.cricinfo.com/cricketers/kusal-perera-300631',careerStats:{batting:null,bowling:null},careerSourceUrl:null,careerPlayerId:null,careerProvider:null,careerCoverage:'Technical provider coverage'}}},'300631')
 const {container}=render(<CareerProfileContent profile={profile} />)
 expect(screen.getByText('Read biography')).toBeTruthy()
 expect(screen.getByRole('link',{name:/Read more/}).getAttribute('href')).toContain('cricinfo.com')
 expect(container.textContent).not.toMatch(/Cricinfo|Cricbuzz|ESPN|provider|extract/i)
})
