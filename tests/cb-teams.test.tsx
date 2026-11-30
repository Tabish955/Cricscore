// @vitest-environment jsdom
import {afterEach,it,expect,vi} from 'vitest'
import {render,screen,cleanup} from '@testing-library/react'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import {CricbuzzPlayer} from '@/components/CricbuzzPlayer'
vi.mock('@/components/PlayerAvatar',()=>({PlayerAvatar:()=>null}))
afterEach(()=>{cleanup();vi.unstubAllGlobals()})
it('shows published team history without claiming current membership',async()=>{
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({success:true,result:{player:{playerId:'12201',publishedPlayerId:'12201',found:true,name:'Harry Brook',teams:['England','Yorkshire','Lahore Qalandars','Delhi Capitals'],careerStats:{batting:null,bowling:null}}}}))))
 const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}});const view=render(<QueryClientProvider client={client}><CricbuzzPlayer id="12201"/></QueryClientProvider>)
 expect(await screen.findByText('Lahore Qalandars')).toBeTruthy();expect(screen.getByText('Yorkshire')).toBeTruthy();expect(screen.getByText(/not confirmation of a current contract/)).toBeTruthy();view.unmount();client.clear()
})
