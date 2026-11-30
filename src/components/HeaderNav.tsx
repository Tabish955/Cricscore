'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/', label: 'Matches' },
  { href: '/series', label: 'Series' },
  { href: '/teams', label: 'Teams' },
  { href: '/standings', label: 'Standings' },
  { href: '/search', label: 'Search' },
  { href: '/favorites', label: 'Favorites' },
  { href: '/about', label: 'About' },
]

export function HeaderNav() {
  const pathname = usePathname()
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))
  return (
    <nav aria-label="Primary" className="primary-nav order-3 -mx-1 flex w-full gap-0.5 overflow-x-auto pb-0.5 lg:order-none lg:ml-auto lg:w-auto lg:overflow-visible lg:pb-0">
      {NAV.map((item) => {
        const active = isActive(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-[44px] items-center whitespace-nowrap border-b-2 px-3 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brass-light ${
              active ? 'border-brass text-pine-950' : 'border-transparent text-slate-500 hover:text-pine-950'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
