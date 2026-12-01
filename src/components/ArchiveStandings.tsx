'use client'
import Link from 'next/link'
import {matchesCompetition} from '@/lib/competition-search'
import {useState} from 'react'
import {useQuery} from '@tanstack/react-query'
import {ErrorState,LoadingCard} from '@/components/States'
type Competition={id:string;name:string;dates:string;sourceUrl:string}
type Table={groups:{name:string;columns:string[];rows:string[][]}[];sourceUrl:string;name:string;sourceProvider?:string;coverage?:string}
async function read<T>(path:string,signal:AbortSignal):Promise<T>{
 const r=await fetch(`/api/cricket/${path}`,{cache:'no-store',signal});const j=await r.json();
 if(!r.ok||!j.success)throw new Error(j.error?.message||`Request failed (HTTP ${r.status})`);return j.result as T
}
export function ArchiveStandings(){
 const [year,setYear]=useState(String(new Date().getUTCFullYear())),[search,setSearch]=useState(''),[id,setId]=useState('')
 const q=useQuery({queryKey:['competition-archive',year],retry:false,queryFn:({signal})=>read<{competitions:Competition[];coverage:string}>(`competitions/archive/${year}`,signal)})
 const table=useQuery({queryKey:['archive-table',year,id],enabled:!!id,retry:false,queryFn:({signal})=>read<Table>(`competitions/cb/${id}/standings?year=${year}`,signal)})
 const fixtures=useQuery({queryKey:['archive-matches',year,id],enabled:!!id,retry:false,queryFn:({signal})=>read<{matches:{matchId:string;team1:string;team2:string;status:string;matchDesc:string;venue:string;startDate:number|null}[]}>(`competitions/cb/${id}/matches?year=${year}`,signal)})
 const entries=(q.data?.competitions??[]).filter(c=>matchesCompetition(c.name,search))
 return <section aria-label="Historical standings" className="rounded-xl border border-edge bg-card p-4">
 <h2 className="text-lg font-bold text-pine-900">Historical competitions</h2>
 <div className="my-2 flex flex-wrap gap-2">{['IPL','PSL','Mens BBL','WBBL','CPL','BPL'].map(q=><button key={q} type="button" className="rounded border px-3 py-1 text-sm" onClick={()=>{setSearch(q);setId('')}}>{q}</button>)}</div>
 <p className="text-xs text-slate-500">Search full names or abbreviations. For a cross-year season such as BBL 2024–25, select its starting archive year, 2024.</p>
 <div className="my-3 flex flex-wrap gap-3"><label>Archive year <select aria-label="Archive year" className="rounded border p-2" value={year} onChange={e=>{setYear(e.target.value);setId('')}}>{Array.from({length:new Date().getUTCFullYear()-1799},(_,i)=>String(new Date().getUTCFullYear()-i)).map(y=><option key={y}>{y}</option>)}</select></label>
 <label className="grow">Competition <input aria-label="Search historical competitions" type="search" placeholder="Search this year's archive" className="ml-2 rounded border p-2" value={search} onChange={e=>setSearch(e.target.value)}/></label></div>
 {q.isPending?<LoadingCard label="Loading competition archive…"/>:q.isError?<ErrorState title="Archive unavailable" detail={q.error.message} onRetry={()=>q.refetch()}/>:<>
 <p className="text-xs text-slate-500">{q.data?.coverage} {entries.length} matching entries. Archive-year availability depends on the source.</p>
 <ul aria-label="Historical competition suggestions" className="my-3 max-h-64 divide-y overflow-y-auto">{entries.map(c=><li key={c.id}><button type="button" aria-pressed={id===c.id} onClick={()=>setId(c.id)} className="w-full p-2 text-left text-sm hover:bg-pine-50">{c.name}<span className="ml-2 text-xs text-slate-500">{c.dates}</span></button></li>)}</ul>
 {!entries.length?<p>No matching competitions in this archive year. Try a different year or name.</p>:null}</>}
 {id?<section aria-label="Archived matches" className="my-5 border-t border-edge pt-4"><h3 className="font-bold text-pine-900">Season matches & results</h3>{fixtures.isPending?<LoadingCard label="Loading archived matches…"/>:fixtures.isError?<ErrorState title="Archived matches unavailable" detail={fixtures.error.message} onRetry={()=>fixtures.refetch()}/>:<ul className="mt-3 grid gap-3 md:grid-cols-2">{fixtures.data?.matches.map(m=><li key={m.matchId}><Link href={`/match/cb/${m.matchId}`} className="block rounded-lg border border-edge p-3 hover:bg-pine-50 focus-visible:ring-2 focus-visible:ring-brass"><p className="text-xs text-slate-500">{m.matchDesc}{m.startDate?` · ${new Date(m.startDate).toISOString().slice(0,10)}`:''}</p><p className="mt-1 text-sm font-bold">{m.team1} vs {m.team2}</p><p className="mt-1 text-xs text-pine-800">{m.status || 'Result not published'}</p>{m.venue?<p className="mt-1 text-xs text-slate-500">{m.venue}</p>:null}</Link></li>)}</ul>}</section>:null}
 {id?table.isPending?<LoadingCard label="Loading historical table…"/>:table.isError?<ErrorState title="Historical table unavailable" detail={table.error.message} onRetry={()=>table.refetch()}/>:table.data?<div><h3 className="font-bold">{table.data.name}</h3>{table.data.coverage?<p className="my-2 text-xs text-slate-500">{table.data.coverage}</p>:null}{table.data.groups.map((g,i)=><div key={i} className="my-3 overflow-x-auto"><h4>{g.name}</h4><table className="w-full text-sm"><thead><tr>{g.columns.map((c,i)=><th key={i} className="p-2 text-left">{c}</th>)}</tr></thead><tbody>{g.rows.map((r,i)=><tr key={i} className="border-t">{r.map((v,i)=><td key={i} className="p-2">{v}</td>)}</tr>)}</tbody></table></div>)}{!table.data.groups.length?<p>No points table published for this competition.</p>:null}<a className="text-xs underline" href={table.data.sourceUrl} target="_blank" rel="noreferrer">{table.data.sourceProvider==='pcb'?'View official PCB table':'View published table'}</a></div>:null:null}
 </section>
}
