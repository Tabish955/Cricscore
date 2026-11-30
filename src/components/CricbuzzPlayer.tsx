'use client'
import {useQuery} from '@tanstack/react-query'
import {PlayerAvatar} from './PlayerAvatar'
import {ErrorState,LoadingCard} from './States'
type CareerTable={title:string;formats:{format:string;statistics:Record<string,string|null>}[]}
type Profile={playerId:string;publishedPlayerId:string;found:boolean;name:string;teams?:string[];biography:string|null;personalInfo:Record<string,string|null>;careerStats:{batting:CareerTable|null;bowling:CareerTable|null}}
export function CricbuzzPlayer({id}:{id:string}){
 const q=useQuery({queryKey:['cb-profile',id],retry:false,queryFn:async({signal})=>{
  const r=await fetch(`/api/cricket/cb/player/${id}`,{signal,cache:'no-store'});const j=await r.json();const p=j.result?.player as Profile|undefined;
  if(!r.ok||!j.success||!p?.found||String(p.playerId)!==id||String(p.publishedPlayerId)!==id)throw Error('This player profile is not currently published or could not be verified.');return p
 }})
 if(q.isPending)return <LoadingCard label="Loading player profile…"/>
 if(!q.data)return <ErrorState title="Profile unavailable" detail={q.error?.message} onRetry={()=>q.refetch()}/>
 const p=q.data
 return <section className="space-y-4 rounded-xl border border-edge bg-card p-4"><h2 className="flex items-center gap-3 text-xl font-bold"><PlayerAvatar provider="cb" playerId={id} name={p.name} size={64}/>{p.name}</h2><dl className="grid gap-3 text-sm sm:grid-cols-2">{Object.entries(p.personalInfo||{}).filter(([,v])=>v).map(([k,v])=><div key={k}><dt className="capitalize text-slate-500">{k.replace(/([A-Z])/g,' $1')}</dt><dd>{v}</dd></div>)}</dl><section aria-label="Teams played for"><h3 className="font-bold">Teams played for</h3><p className="mt-1 text-xs text-slate-500">Published team history, not confirmation of a current contract or squad place.</p>{p.teams?.length?<ul className="mt-2 flex flex-wrap gap-2">{p.teams.map(t=><li key={t} className="rounded border border-edge px-2 py-1 text-sm">{t}</li>)}</ul>:<p className="mt-2 text-sm">Team history not supplied for this player.</p>}</section>{p.biography?<p className="whitespace-pre-line text-sm">{p.biography}</p>:<p className="text-sm">Biography not published.</p>}{(['batting','bowling'] as const).map(kind=>{const table=p.careerStats?.[kind];return <div key={kind} className="overflow-x-auto"><h3 className="font-bold capitalize">{kind} career</h3>{table?<table className="text-sm"><thead><tr><th className="p-2">Format</th>{Object.keys(table.formats[0]?.statistics||{}).map(k=><th key={k} className="p-2">{k}</th>)}</tr></thead><tbody>{table.formats.map(f=><tr key={f.format}><th className="p-2">{f.format}</th>{Object.values(f.statistics).map((v,i)=><td key={i} className="p-2">{v??'—'}</td>)}</tr>)}</tbody></table>:<p className="text-sm">Career statistics unavailable for this player.</p>}</div>})}</section>
}
