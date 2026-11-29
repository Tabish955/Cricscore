import type { Metadata } from 'next'
import Link from 'next/link'
import { ServiceStatus } from '@/components/ServiceStatus'
import { SampleModeToggle } from '@/components/SampleModeToggle'

export const metadata: Metadata = { title: 'About Cricline', description: 'Cricket scores, match details and a place to follow your teams.' }

export default function AboutPage() {
  return <div className="mx-auto max-w-4xl space-y-8">
    <header className="border-b border-edge pb-7"><h1 className="font-display text-5xl font-bold text-pine-950">For the game.</h1><p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">Cricline brings the match into focus. Follow the score, explore the innings, and keep your teams close. From the opening session to the final result.</p></header>
    <section className="grid gap-8 sm:grid-cols-2"><div><h2 className="font-display text-3xl font-bold text-pine-950">A place for your cricket</h2><p className="mt-3 text-sm leading-7 text-slate-600">Find live matches, results and fixtures in the matchday desk. Open a match for scorecards, commentary, squads and statistics where available.</p><Link href="/" className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-brass hover:underline">Explore matches</Link></div><div><h2 className="font-display text-3xl font-bold text-pine-950">Your favorites, your device</h2><p className="mt-3 text-sm leading-7 text-slate-600">Tap the star to save a match or team. Favorites stay in this browser, without an account. Match times follow your local timezone.</p><Link href="/favorites" className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-brass hover:underline">Open favorites</Link></div></section>
    <section className="rounded-lg border border-edge bg-white p-6"><h2 className="font-display text-3xl font-bold text-pine-950">Keeping up with play</h2><p className="mt-3 text-sm leading-7 text-slate-600">Scores refresh automatically while the page is open. The update indicator shows the last successful refresh. If your connection drops, the last available score stays visible. Coverage varies by match; a dash means unavailable, not zero.</p></section>
    <section aria-labelledby="service-status" className="border-t border-edge pt-6"><h2 id="service-status" className="text-sm font-bold text-pine-950">Service status</h2><ServiceStatus /></section>
    <details className="rounded-lg border border-edge bg-white p-5"><summary className="cursor-pointer text-sm font-bold text-pine-950">Try the offline demo</summary><p className="my-3 text-xs leading-6 text-slate-600">Explore with fictional teams and recorded sample scores. Demo mode is clearly labelled and can be switched off at any time.</p><SampleModeToggle /><Link href="/demo" className="mt-3 block text-xs font-semibold underline">Open recorded demo</Link></details>
  </div>
}
