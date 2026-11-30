'use client'
import Link from 'next/link'
import {PlayerAvatar} from '@/components/PlayerAvatar'
import {useState} from 'react'
import {useQuery} from '@tanstack/react-query'
import {TeamBadge} from '@/components/TeamBadge'
import {ErrorState,LoadingCard} from '@/components/States'
type Row={id:string;rank:number;name:string;country:string|null;rating:number;points:number|null;matches:number|null;team:{name:string;flagUrl:string|null;flagHighResUrl?:string|null}|null}
type Rankings={formats:Record<string,Row[]>;fetchedAt:string;sourceUrl:string;coverage:string}
export function RankingsPanel(){
 const [gender,setGender]=useState('men'),[category,setCategory]=useState('teams'),[format,setFormat]=useState('test')
 const q=useQuery({queryKey:['icc-rankings',gender,category],retry:false,refetchInterval:300_000,queryFn:async({signal})=>{
  const r=await fetch(`/api/cricket/rankings/${gender}/${category}`,{cache:'no-store',signal:AbortSignal.any([signal,AbortSignal.timeout(20_000)])});
  if(!r.ok)throw new Error(`Rankings request failed (HTTP ${r.status}; ${gender}/${category}). Please retry.`);const j=await r.json();if(!j.success||!j.result?.formats)throw new Error('Invalid rankings response.');return j.result as Rankings
 }})
 const rows=q.data?.formats[format]??[]
 return <section aria-label="ICC rankings" className="rounded-xl border border-edge bg-white p-4">
  <h2 className="text-lg font-bold text-pine-900">ICC rankings</h2>
  <div className="my-3 flex flex-wrap gap-3">
   <label>Competition <select aria-label="Rankings competition" value={gender} onChange={e=>{setGender(e.target.value);if(e.target.value==='women')setFormat('odi')}} className="rounded border p-2"><option value="men">Men</option><option value="women">Women</option></select></label>
   <div role="group" aria-label="Rankings category" className="flex flex-wrap gap-2">{([["teams","Teams"],['batting','Batters'],['bowling','Bowlers'],['all-rounder','All-rounders']] as const).map(([v,t])=><button type="button" key={v} aria-pressed={category===v} onClick={()=>setCategory(v)} className={`rounded-lg border px-3 py-2 text-sm font-semibold ${category===v?'bg-pine-900 text-white':'bg-white text-pine-900'}`}>{t}</button>)}</div>
   <label>Format <select aria-label="Rankings format" value={format} onChange={e=>setFormat(e.target.value)} className="rounded border p-2">{(gender==='women'?['odi','t20']:['test','odi','t20']).map(f=><option key={f} value={f}>{f.toUpperCase()}</option>)}</select></label>
  </div>
  <p className="mb-3 text-xs text-slate-500">Official categories: teams, batting, bowling and all-rounders. ICC does not publish a separate fielding ranking.</p>
  {q.isPending?<LoadingCard label="Fetching rankings…"/>:q.isError&&!q.data?<ErrorState title="Rankings unavailable" detail={q.error instanceof Error?q.error.message:undefined} onRetry={()=>q.refetch()}/>:<>
   {q.isError?<p role="status">Refresh failed. Showing the last successfully retrieved rankings.</p>:null}
   <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="p-2">Rank</th><th className="p-2">{category==='teams'?'Team':'Player'}</th><th className="p-2 text-right">Rating</th></tr></thead><tbody>{rows.map(r=><tr key={`${r.rank}:${r.id}`} className="border-b"><td className="p-2 tabular-nums">{r.rank}</td><th scope="row" className="p-2 text-left"><span className="flex items-center gap-2"><TeamBadge assetKey={`rankings:${r.country}`} name={r.country??r.name} flagUrl={r.team?.flagUrl} flagHighResUrl={r.team?.flagHighResUrl} size="xs"/><span>{category==='teams'?r.name:<Link href={`/players/cb/${encodeURIComponent(r.id)}?${new URLSearchParams({name:r.name})}`} className="inline-flex items-center gap-2 hover:underline"><PlayerAvatar provider="cb" playerId={r.id} name={r.name} size={28}/>{r.name}</Link>}{category!=='teams'?<span className="block text-xs font-normal text-slate-500">{r.country}</span>:null}</span></span></th><td className="p-2 text-right tabular-nums">{r.rating}</td></tr>)}</tbody></table></div>
   {!rows.length?<p className="py-3">No rankings published for this selection.</p>:null}
   <p className="mt-3 text-xs text-slate-500">{q.data?.coverage} Refreshes every five minutes. Retrieved {q.data?.fetchedAt?new Date(q.data.fetchedAt).toLocaleString():'—'}.</p>
   <a href={q.data?.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs underline">Rankings source</a>
  </>}
 </section>
}
