// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, waitFor, fireEvent } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PlayerAvatar } from '@/components/PlayerAvatar'
afterEach(()=>{cleanup();vi.unstubAllGlobals()})
const payload={success:true,result:{player:{provider:'espn',playerId:'253802',name:'Virat Kohli',imageUrl:'https://a.espncdn.com/i/headshots/cricket/players/full/253802.png',personalInfo:{},biography:null,careerStats:{batting:null,bowling:null},careerCoverage:'Unavailable'}}}
it('loads visible widgets without profile navigation, deduplicates requests and retains initials on image failure',async()=>{
  vi.stubGlobal('IntersectionObserver',undefined)
  // Remove the property: the component correctly detects browser support using `in`.
  delete (window as unknown as Record<string,unknown>).IntersectionObserver
  const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify(payload)))
  vi.stubGlobal('fetch',fetcher)
  const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}})
  const view=render(<QueryClientProvider client={client}><PlayerAvatar playerId="253802" name="Virat Kohli" /><PlayerAvatar playerId="253802" name="Virat Kohli" /></QueryClientProvider>)
  await waitFor(()=>expect(view.container.querySelectorAll('img')).toHaveLength(2))
  expect(fetcher).toHaveBeenCalledTimes(1)
  expect(fetcher.mock.calls[0]![0]).toBe('/api/cricket/espn/player/253802/summary')
  fireEvent.error(view.container.querySelector('img')!)
  expect(view.container.querySelectorAll('img')).toHaveLength(1)
  expect(view.container.textContent).toContain('VK')
  view.unmount();client.clear()
})
it('does not treat Cricbuzz IDs as ESPN IDs',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({success:true,result:{player:{playerId:'1413',publishedPlayerId:'1413',found:true,imageUrl:null}}}))); vi.stubGlobal('fetch',fetcher)
  const client=new QueryClient()
  render(<QueryClientProvider client={client}><PlayerAvatar provider="cb" playerId="1413" name="Virat Kohli" /></QueryClientProvider>)
  await waitFor(()=>expect(fetcher).toHaveBeenCalled())
  expect(fetcher.mock.calls.every(c=>c[0]==='/api/cricket/cb/player/1413')).toBe(true)
})
