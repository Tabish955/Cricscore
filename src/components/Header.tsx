import Link from 'next/link'
import { HeaderNav } from './HeaderNav'

export function BrandMark({ size = 30 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
    <circle cx="20" cy="20" r="18" fill="#bd302d" />
    <path d="M17 4c-6 10-6 22 0 32M23 4c6 10 6 22 0 32" fill="none" stroke="white" strokeWidth="1.5" />
    <path d="m14 12 3 1m-4 6 3 .5m-2 6 3-.5m9-13-3 1m4 6-3 .5m2 6-3-.5" stroke="white" strokeWidth="1.5" />
  </svg>
}

export function Header() {
  return <header className="site-header sticky top-0 z-40 border-b border-edge bg-white">
    <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-10 px-4 pt-3 sm:px-6 lg:px-8 lg:pt-0">
      <Link href="/" aria-label="Cricline home" className="flex min-h-[56px] items-center gap-2.5 rounded-sm focus-visible:ring-2 focus-visible:ring-brass">
        <BrandMark size={33} />
        <span className="font-display text-[34px] font-bold leading-none tracking-tight text-pine-950">cricline<span className="text-brass">.</span></span>
      </Link>
      <span className="ml-auto text-[10px] font-semibold text-slate-500 lg:hidden">The game, in focus.</span>
      <HeaderNav />
    </div>
  </header>
}

export function Footer() {
  return <footer className="mt-16 border-t border-edge bg-white">
    <div className="mx-auto max-w-[1360px] px-4 py-9 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div><div className="flex items-center gap-2"><BrandMark size={25} /><span className="font-display text-3xl font-bold text-pine-950">cricline.</span></div><p className="mt-2 text-xs text-slate-500">For the game. From first ball to stumps.</p></div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-pine-900">
          {([['/','Matches'],['/series','Series'],['/teams','Teams'],['/standings','Standings'],['/favorites','Favorites'],['/about','About'],['/privacy','Privacy'],['/terms','Terms'],['/demo','Recorded demo']] as const).map(([href,label])=><Link key={href} href={href} className="flex min-h-[44px] items-center hover:underline">{label}</Link>)}
        </nav>
      </div>
      <p className="mt-7 border-t border-edge pt-4 text-[11px] leading-5 text-slate-500">Team and league marks belong to their respective owners. No affiliation or ownership is claimed.</p>
    </div>
  </footer>
}
