import {it,expect,vi,afterEach} from 'vitest'
import {fetchList,fetchDiagnostics} from '@/lib/api/client'
import {isSampleMode} from '@/lib/sample/mode'
afterEach(()=>vi.unstubAllGlobals())
it('ignores an obsolete saved demo preference and requests real match data',async()=>{
 vi.stubGlobal('window',{localStorage:{getItem:()=> '1'}})
 vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify({success:true,result:{matches:[]}}))))
 expect(isSampleMode()).toBe(false)
 expect((await fetchList('live')).data.matches).toHaveLength(0)
 expect(fetch).toHaveBeenCalledWith('/api/cricket/matches/live',expect.anything())
})
it('does not substitute fictional matches during an outage',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>{throw Error('offline')}))
 await expect(fetchList('live')).rejects.toThrow('offline')
})
it('diagnostics always request the real endpoint',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify({success:true,status:'ok'}))))
 expect((await fetchDiagnostics('health')).body).toEqual({success:true,status:'ok'})
 expect(fetch).toHaveBeenCalledWith('/api/cricket/health',expect.anything())
})
