'use client'
import { PlayerAvatar } from '@/components/PlayerAvatar'
import { useState } from 'react'
import type { ScorecardView } from '@/lib/api/normalize'

/** Interactive scorecard summaries, not fabricated shot or pitch coordinates. */
export function PlayerStatistics({ scorecard, provider = 'espn' }: { scorecard?: ScorecardView; provider?: string }) {
  const [innings, setInnings] = useState('')
  const [batter, setBatter] = useState('')
  const [bowler, setBowler] = useState('')
  const inn = scorecard?.innings.find(i => String(i.inningsId) === innings) ?? scorecard?.innings.at(-1)
  const bat = inn?.batsmen.find((b,i) => String(b.id ?? i) === batter) ?? inn?.batsmen[0]
  const bowl = inn?.bowlers.find((b,i) => String(b.id ?? i) === bowler) ?? inn?.bowlers[0]
  const parts = bat && bat.runs !== null && bat.fours !== null && bat.sixes !== null && bat.runs >= bat.fours*4+bat.sixes*6
    ? [{name:'Fours',runs:bat.fours*4,color:'#3b9664'}, {name:'Sixes',runs:bat.sixes*6,color:'#8359b0'}, {name:'Other bat runs',runs:bat.runs-bat.fours*4-bat.sixes*6,color:'#d69536'}] : null
  if (!inn) return null
  return <section aria-label="Player statistics" className="space-y-3 rounded-xl border border-edge bg-card p-4">
    <h3 className="font-bold">Player statistics</h3>
    <label className="block text-xs">Player statistics innings <select className="ml-2 rounded border border-edge p-2" value={String(inn.inningsId)} onChange={e=>{setInnings(e.target.value);setBatter('');setBowler('')}}>{scorecard?.innings.map(i=><option key={i.inningsId} value={String(i.inningsId)}>{i.team} · innings {i.inningsId}</option>)}</select></label>
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border border-edge p-3"><h4 className="text-sm font-bold">Batting scoring mix</h4>
        <label className="text-xs">Batter <select className="m-2 max-w-full rounded border border-edge p-2" value={bat ? String(bat.id ?? inn.batsmen.indexOf(bat)) : ''} onChange={e=>setBatter(e.target.value)}>{inn.batsmen.map((b,i)=><option key={b.id ?? i} value={String(b.id ?? i)}>{b.name}</option>)}</select></label>
        {bat ? <><PlayerAvatar provider={provider} playerId={bat.id} name={bat.name} size={48} /><p className="text-sm font-semibold">{bat.runs ?? '—'} runs ({bat.balls ?? '—'} balls) · SR {bat.strikeRate ?? '—'}</p><p className="my-2 text-xs">{bat.fours ?? '—'} fours · {bat.sixes ?? '—'} sixes</p></> : <p className="text-xs">Batting figures unavailable.</p>}
        {parts ? <><div className="my-3 flex h-8 overflow-hidden rounded" role="img" aria-label={parts.map(p=>`${p.name}: ${p.runs} runs`).join(', ')}>{parts.map(p=><div key={p.name} style={{background:p.color,width:`${bat?.runs ? p.runs/bat.runs*100 : 0}%`}} title={`${p.name}: ${p.runs} runs`} />)}</div><ul className="text-xs">{parts.map(p=><li key={p.name}>{p.name}: {p.runs} runs</li>)}</ul></> : null}
        <p className="mt-2 text-xs text-slate-500">Other bat runs are the remainder after boundaries, not singles or shot directions.</p>
      </div>
      <div className="rounded-lg border border-edge p-3"><h4 className="text-sm font-bold">Bowling figures</h4>
        <label className="text-xs">Bowler <select className="m-2 max-w-full rounded border border-edge p-2" value={bowl ? String(bowl.id ?? inn.bowlers.indexOf(bowl)) : ''} onChange={e=>setBowler(e.target.value)}>{inn.bowlers.map((b,i)=><option key={b.id ?? i} value={String(b.id ?? i)}>{b.name}</option>)}</select></label>
        {bowl ? <><PlayerAvatar provider={provider} playerId={bowl.id} name={bowl.name} size={48} /><dl className="grid grid-cols-3 gap-3 text-xs">{[['Overs',bowl.overs],['Maidens',bowl.maidens],['Runs',bowl.runs],['Wickets',bowl.wickets],['Economy',bowl.economy],['Wides',bowl.wides]].map(([k,v])=><div key={String(k)}><dt className="text-slate-500">{k}</dt><dd className="text-lg font-bold tabular-nums">{v ?? '—'}</dd></div>)}</dl></> : <p className="text-xs">Bowling figures unavailable.</p>}
        <p className="mt-3 text-xs text-slate-500">Pitch map: not supplied.</p>
      </div>
    </div>
    <p className="text-xs text-slate-500">Innings figures for the selected players, not a current-players indicator.</p>
  </section>
}
