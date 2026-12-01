'use client'
import {useContext,useEffect,useState} from 'react'
import {QueryClientContext,useQuery} from '@tanstack/react-query'
import type {MatchView} from '@/lib/api/normalize'
import {toProxyUrl} from '@/lib/api/allowlist'
import {useOnlineStatus} from '@/lib/hooks'
type Current={complementDerived?:boolean;sourceProvider?:string;sourceMatchId?:string;teams:{id:string;name:string;percent:number}[];drawPercent:number;over:number|null;sourceUpdatedAt:string|null}
type Sample={at:string;current:Current}
const colors=['#17634a','#b45309','#6d49a0']
export function CardWinProbability({match}:{match:MatchView}){
 const client=useContext(QueryClientContext)
 return client&&match.live?<WinProbability match={match} compact/>:null
}
export function WinProbability({match,compact=false}:{match:MatchView;compact?:boolean}){
 // Keying by provider/match prevents graph samples leaking between matches.
 return <ProbabilitySession key={match.key} match={match} compact={compact}/>
}
function ProbabilitySession({match,compact}:{match:MatchView;compact:boolean}){
 const online=useOnlineStatus()
 const [samples,setSamples]=useState<Sample[]>([]),[selected,setSelected]=useState<number|null>(null)
 const context=new URL(match.links.detail||'/', 'https://cricketapi-beryl.vercel.app').searchParams
 const league=context.get('league') || (match.provider==='espn'?match.seriesId:null)
 const teamSignature=[match.team1?.id,match.team2?.id].filter(Boolean).sort().join(':')
 const ready=!!match.team1?.id&&!!match.team2?.id&&match.team1.id!==match.team2.id
 const endpoint=match.provider==='cb'?toProxyUrl(`/cb/match/${match.matchId}/win-probability`):match.provider==='espn'&&league?toProxyUrl(`/espn/match/${match.matchId}/win-probability?league=${league}`):null
 const query=useQuery({queryKey:['win-probability',match.key,league,teamSignature],enabled:!!endpoint&&online&&ready,refetchInterval:match.live&&online&&ready?(compact?60000:20000):false,refetchIntervalInBackground:false,staleTime:15000,retry:1,queryFn:async({signal})=>{
  const r=await fetch(endpoint!,{cache:'no-store',signal});const j=await r.json();if(!r.ok||!j.success)throw new Error('Win probability feed unavailable')
  if(String(j.result?.matchId)!==match.matchId)throw new Error('Probability identity mismatch')
  const c=j.result.current as Current|null
  if(c){const ids=[match.team1?.id,match.team2?.id];if(c.teams?.length!==2||c.teams.some(t=>!ids.includes(t.id)||typeof t.percent!=='number'||!Number.isFinite(t.percent)||t.percent<0||t.percent>100)||new Set(c.teams.map(t=>t.id)).size!==2||typeof c.drawPercent!=='number'||!Number.isFinite(c.drawPercent)||c.drawPercent<0||c.drawPercent>100||Math.abs(c.teams.reduce((a,t)=>a+t.percent,0)+c.drawPercent-100)>1)throw new Error('Unverified probability teams or values')}
  return {current:c,at:String(j.meta?.source?.fetchedAt||new Date().toISOString())}
 }})
 useEffect(()=>{if(!query.data?.current)return;const sample={at:query.data.at,current:query.data.current};setSamples(old=>old.at(-1)?.at===sample.at?old:old.length&&old.at(-1)?.current.sourceProvider!==sample.current.sourceProvider?[sample]:[...old,sample].slice(-240))},[query.data])
 const latest=query.data?.current
 const observation=selected===null?samples.at(-1):samples[selected]
 const current=observation?.current||latest
 const first=samples[0]
 const lead=latest?.teams[0]
 const shift=lead&&first?lead.percent-(first.current.teams.find(t=>t.id===lead.id)?.percent??lead.percent):0
 const start=Date.parse(samples[0]?.at||'')||0,end=Date.parse(samples.at(-1)?.at||'')||start
 const x=(s:Sample)=>40+(Date.parse(s.at)-start)/Math.max(1,end-start)*600
 const y=(p:number)=>200-p*1.7
 const model=current?.sourceProvider==='cricinfo'?'ESPNcricinfo':current?.sourceProvider==='cb'||(!current?.sourceProvider&&match.provider==='cb')?'Cricbuzz':'ESPN'
 if(compact)return <div aria-label="Win probability summary" className="border-t border-edge px-4 py-2.5"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Win probability{current?` · ${model}`:''}</p>{current?<div className="mt-1 flex flex-wrap justify-between gap-2 text-xs">{current.teams.map(t=><span key={t.id}>{t.name} <strong>{t.percent.toFixed(1)}%</strong></span>)}{current.drawPercent>0?<span>Draw / tie {current.drawPercent.toFixed(1)}%</span>:null}</div>:<p className="mt-1 text-xs text-slate-500">{!ready?'Waiting for teams…':query.isPending?'Loading…':query.isError?'Temporarily unavailable':'Not published by provider'}</p>}</div>
 return <section aria-label="Win probability" className="rounded-xl border border-edge bg-card p-4 sm:p-5">
 <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold text-pine-900">Win probability</h2><span className="text-xs text-slate-500">{model} model</span></div>
 <p className="mt-1 text-xs text-slate-500">Provider prediction, not a guaranteed result.</p>
 {!endpoint?<p className="mt-4 text-sm">No verified probability feed for this match.</p>:!ready?<p role="status" className="mt-4 text-sm">Waiting for team information…</p>:query.isPending?<p role="status" className="mt-4 text-sm">Loading win probability…</p>:null}
 {query.isError?<div role="status" className="mt-3 text-sm text-amber-800">Probability update unavailable.{samples.length?' Last successful observations remain below.':''} <button onClick={()=>query.refetch()} className="underline">Retry</button></div>:null}
 {!online?<p role="status" className="mt-2 text-xs text-amber-800">Offline · updates paused</p>:null}
 {!query.isPending&&!query.isError&&endpoint&&!latest?<p className="mt-4 text-sm text-slate-600">The provider is not publishing a verified probability for this match. No estimate has been substituted.</p>:null}
 {current?<><div className="my-4 flex flex-wrap gap-x-6 gap-y-3">{current.teams.map((t,i)=><div key={t.id}><p className="text-xs font-semibold" style={{color:colors[i]}}>{t.name}</p><p className="text-2xl font-bold tabular-nums">{t.percent.toFixed(1)}%</p></div>)}{current.drawPercent>0?<div><p className="text-xs">Draw / tie</p><p className="text-2xl font-bold">{current.drawPercent.toFixed(1)}%</p></div>:null}</div>
 <div className="flex h-2 overflow-hidden rounded-full" aria-hidden="true">{current.teams.map((t,i)=><span key={t.id} style={{width:`${t.percent}%`,background:colors[i]}}/>)}{current.drawPercent>0?<span style={{width:`${current.drawPercent}%`,background:colors[2]}}/>:null}</div>
 <p className="mt-3 text-xs text-slate-500">{selected===null?(latest?'Latest observation':'Last recorded observation'):'Selected observation'}{observation?` · ${observation.at.replace('T',' ').slice(0,19)} UTC`:''}{current.over!==null?` · provider over ${current.over}`:''}{current.sourceUpdatedAt?` · source updated ${current.sourceUpdatedAt.replace('T',' ').slice(0,19)} UTC`:''}</p>
 <h3 className="mt-5 text-sm font-semibold">Probability trend · this visit</h3>
 {samples.length<2?<p className="mt-2 text-sm text-slate-500">Waiting for another observation to draw the trend. Earlier match history is not supplied by this feed.</p>:<>
 <svg viewBox="0 0 660 230" role="img" aria-label="Win probability observations since opening this match" className="mt-2 w-full">{[0,50,100].map(p=><g key={p}><line x1="40" x2="640" y1={y(p)} y2={y(p)} stroke="#dce5df" strokeDasharray="4 4"/><text x="0" y={y(p)+4} fontSize="11" fill="#64748b">{p}%</text></g>)}{[...current.teams.map(t=>t.id),...(samples.some(s=>s.current.drawPercent>0)?['draw']:[])].map((id,index)=><g key={id}>{samples.map((s,i)=>{const value=id==='draw'?s.current.drawPercent:s.current.teams.find(t=>t.id===id)?.percent;const prev=samples[i-1];const previous=prev?(id==='draw'?prev.current.drawPercent:prev.current.teams.find(t=>t.id===id)?.percent):undefined;return value===undefined?null:<g key={s.at}>{prev&&previous!==undefined&&Date.parse(s.at)-Date.parse(prev.at)<=60000?<line x1={x(prev)} y1={y(previous)} x2={x(s)} y2={y(value)} stroke={colors[index]} strokeWidth="2"/>:null}<circle cx={x(s)} cy={y(value)} r="3" fill={colors[index]}><title>{s.at} · {id==='draw'?'Draw / tie':s.current.teams.find(t=>t.id===id)?.name}: {value.toFixed(1)}%</title></circle></g>})}</g>)}</svg>
 <label className="block text-xs">Explore observations<input aria-label="Explore probability observations" type="range" min={0} max={samples.length-1} value={selected??samples.length-1} onChange={e=>setSelected(Number(e.target.value))} className="mt-2 w-full"/></label><button className="mt-2 text-xs underline" onClick={()=>setSelected(null)}>Return to latest</button>
 </>}
 {Math.abs(shift)>=5&&lead?<p className="mt-3 rounded border border-edge p-3 text-sm">Momentum watch: {lead.name} {shift>0?'up':'down'} {Math.abs(shift).toFixed(1)} percentage points since the first observation.</p>:null}
 {current.complementDerived?<p className="mt-2 text-xs text-slate-500">The other side is the mathematical complement of the published two-way percentage.</p>:null}
 <p className="mt-3 text-xs text-slate-500">Up to 240 observations in this tab. Gaps longer than a minute are not joined. Reopening the page resets the graph; this is not a full-match historical curve.</p>
 </>:null}
 </section>
}
