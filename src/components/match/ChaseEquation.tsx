'use client'
import {useState} from 'react'
import type {MatchView} from '@/lib/api/normalize'
import {currentInningsScore,parseScoreContext,oversToBalls} from '@/lib/rates'
import {parseScoreText} from '@/lib/score'
export function chaseEquation(match:MatchView){
 if(!match.live||/test|first.class/i.test(match.format||'')||/won|drawn|abandon|no result|stumps/i.test(`${match.status} ${match.state}`))return null
 const s=currentInningsScore(match.scores);if(!s||s.score.includes('&'))return null
 const score=parseScoreText(s.score),ctx=parseScoreContext(s.score),used=ctx.balls??oversToBalls(s.overs||'')
 const target=s.target??ctx.target,limit=s.ballLimit??ctx.allowanceBalls
 if(!score||score.wickets===null||score.wickets>=10||used===null||!Number.isInteger(target)||!Number.isInteger(limit)||target!<=score.runs||limit!<=used)return null
 return {runs:target!-score.runs,balls:limit!-used,wickets:10-score.wickets}
}
export function ChaseEquation({match}:{match:MatchView}){
 const [nextOver,setNextOver]=useState(6)
 const eq=chaseEquation(match);if(!eq)return null
 const balls=Math.min(6,eq.balls),projectedRuns=Math.max(0,eq.runs-nextOver),projectedBalls=eq.balls-balls
 return <section aria-label="Chase equation" className="rounded-xl border border-edge bg-card p-4">
 <h2 className="text-lg font-bold text-pine-900">The chase equation</h2>
 <p className="mt-3 text-xl font-bold tabular-nums">{eq.runs} runs · {eq.balls} balls</p><p className="mt-1 text-xs text-slate-500">{eq.wickets} wickets in hand · Required rate {(eq.runs*6/eq.balls).toFixed(2)}</p>
 <details className="mt-4 border-t border-edge pt-3"><summary className="cursor-pointer text-sm font-semibold">What if? Explore the next {balls} balls</summary><label className="mt-3 block text-sm">Hypothetical runs: {nextOver}<input aria-label="Hypothetical next over runs" type="range" min="0" max="36" value={nextOver} onChange={e=>setNextOver(Number(e.target.value))} className="mt-3 w-full"/></label><p aria-live="polite" className="mt-2 text-sm">{projectedRuns===0?'Target reached in this scenario.':projectedBalls>0?`${projectedRuns} from ${projectedBalls} balls · RRR ${(projectedRuns*6/projectedBalls).toFixed(2)}`:'Target not reached in this scenario.'}</p><p className="mt-2 text-xs text-slate-500">Scenario only, not a prediction. Assumes no wickets, extras or revised target.</p></details>
 </section>
}
