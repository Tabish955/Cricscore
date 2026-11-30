'use client'
import { useContext, useEffect, useRef, useState } from 'react'
import { QueryClientContext, useQuery } from '@tanstack/react-query'
import { parseCareerProfile } from './PlayerCareer'
import { isSampleMode } from '@/lib/sample/mode'

// Bound lightweight identity/portrait discovery requests across visible squad/scorecard widgets.
let active = 0
const waiting: Array<() => void> = []
async function bounded<T>(read: () => Promise<T>): Promise<T> {
  if (active >= 6) await new Promise<void>(resolve => waiting.push(resolve))
  active++
  try { return await read() } finally { active--; waiting.shift()?.() }
}
// Slow fallback discovery never occupies the lightweight portrait queue.
let careerActive=0
const careerWaiting:Array<()=>void>=[]
async function careerBounded<T>(read:()=>Promise<T>):Promise<T>{
  if(careerActive>=2)await new Promise<void>(resolve=>careerWaiting.push(resolve))
  careerActive++
  try{return await read()}finally{careerActive--;careerWaiting.shift()?.()}
}
export function PlayerAvatar({ provider = 'espn', playerId, name, size = 32 }: { provider?: string; playerId: string | null; name: string; size?: number }) {
  const client = useContext(QueryClientContext)
  const initials = name.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase() || '?'
  return <span className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-pine-100 text-[10px] font-bold text-pine-800" style={{width:size,height:size}} aria-hidden="true">
    {initials}
    {client && ['espn','cb'].includes(provider) && /^[1-9]\d{0,11}$/.test(playerId || '') && !isSampleMode() ? <Portrait provider={provider} id={playerId!} size={size} /> : null}
  </span>
}
function Portrait({ id, size, provider }: { id: string; size: number; provider:string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [visible,setVisible] = useState(false)
  const [failed,setFailed] = useState<string|null>(null)
  useEffect(()=>{
    const node=ref.current
    if (!node) return
    if (!('IntersectionObserver' in window)) { setVisible(true); return }
    const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setVisible(true);observer.disconnect()}},{rootMargin:'100px'})
    observer.observe(node);return ()=>observer.disconnect()
  },[])
  const q=useQuery({queryKey:['player-summary',provider,id],enabled:visible,staleTime:3600000,retry:0,
    queryFn:({signal})=>bounded(async()=>{
      signal.throwIfAborted()
      const r=await fetch(provider==='cb'?`/api/cricket/cb/player/${id}`:`/api/cricket/espn/player/${id}/summary`,{signal,cache:'no-store'})
      if(!r.ok)throw Error('Portrait unavailable')
      const json=await r.json()
      if(provider==='cb'){const p=json.result?.player;return {imageUrl:json.success&&p?.found&&String(p.playerId)===id&&String(p.publishedPlayerId)===id?p.imageUrl:null}}
      return parseCareerProfile(json,id)
    })})
  const fallback=useQuery({queryKey:['player-profile','espn',id],enabled:provider==='espn' && visible && q.isSuccess && !q.data?.imageUrl,staleTime:3600000,retry:0,
    queryFn:({signal})=>careerBounded(async()=>{
      signal.throwIfAborted()
      const r=await fetch(`/api/cricket/espn/player/${id}`,{signal,cache:'no-store'})
      if(!r.ok)throw Error('Fallback portrait unavailable')
      return parseCareerProfile(await r.json(),id)
    })})
  const imageUrl=q.data?.imageUrl || fallback.data?.imageUrl
  const src=imageUrl ? `/api/team-logo/feed?u=${encodeURIComponent(imageUrl)}` : null
  return <span ref={ref} className="absolute inset-0">{src && failed!==src ? (
    // eslint-disable-next-line @next/next/no-img-element -- same-origin bounded image proxy
    <img key={src} src={src} alt="" width={size} height={size} className="h-full w-full object-cover" loading="lazy" onError={()=>setFailed(src)} />
  ):null}</span>
}
