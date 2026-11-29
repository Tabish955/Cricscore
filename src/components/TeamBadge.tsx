'use client'

import { useMemo, useState } from 'react'
import { loadTeamAssets } from '@/lib/storage'
import { resolveLocalVisual, hashHueFromKey } from '@/lib/team-visuals'
import { ShieldMark } from './ShieldMark'

const assetCache: { map: Map<string, string> | null } = { map: null }

/**
 * Marks chain for a team: feed-verified imageUrl -> same-origin proxy of that
 * same official asset (only when the feed supplied one) -> verified registry
 * -> feed-verified flag -> monogram. Each candidate advances on a failed image load; the monogram
 * renders underneath at all times, and the <img> fades in once loaded.
 *
 * A null feed imageUrl is authoritative: the API only nulls what is known to
 * be missing, so a miss gets NO network request at all — never a guessed or
 * substituted URL, never a retry of a known-404.
 */
const proxyFeed = (url: string) => `/api/team-logo/feed?u=${encodeURIComponent(url)}`

function initials(short: string, name: string): string {
  const base = (short || name).trim()
  const words = base.split(/\s+/).filter(Boolean)
  if (words.length >= 2) return (words[0]![0]! + words[1]![0]!).toUpperCase()
  return base.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || '?'
}

const hueFromKey = hashHueFromKey

export interface TeamBadgeProps {
  /** Provider-namespaced id, e.g. `espn:3609` – used for the asset registry key. */
  assetKey: string
  name: string
  short?: string | null
  /** Verified URL from feed/detail metadata. Preferred over the registry and over any flag. */
  imageUrl?: string | null
  /** Feed-supplied flag URL; used as the left-slot badge only when no verified crest exists. */
  flagUrl?: string | null
  flagHighResUrl?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const SIZES = { xs: 16, sm: 20, md: 24, lg: 28, xl: 32 } as const

export function TeamBadge({ assetKey, name, short, imageUrl, flagUrl, flagHighResUrl, size = 'md', className = '' }: TeamBadgeProps) {
  const px = SIZES[size]
  const [idx, setIdx] = useState(0)
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)

  if (assetCache.map === null && typeof window !== 'undefined') {
    assetCache.map = loadTeamAssets()
  }

  const candidates = useMemo(() => {
    const list: Array<{ src: string; isFlag: boolean }> = []
    const feedUrl = imageUrl && /^https:\/\//i.test(imageUrl) ? imageUrl : null
    const flag = flagUrl && /^https:\/\//i.test(flagUrl) ? flagUrl : null
    const registryUrl = assetCache.map?.get(assetKey) ?? null
    // An explicit verified national flag may fill the rectangular national slot.
    // Clubs (no flagUrl) retain their exact existing crest chain.
    if (flagHighResUrl && /^https:\/\//i.test(flagHighResUrl) && flag) list.push({ src: proxyFeed(flagHighResUrl), isFlag: true })
    if (feedUrl) list.push({ src: feedUrl, isFlag: false })
    // Only when the feed verified an asset exists: the same-origin proxy serves
    // the server-side copy of that exact asset (any allowlisted image host,
    // not just the ESPN template), for browsers/CDNs that cannot hotlink it.
    if (feedUrl) list.push({ src: proxyFeed(feedUrl), isFlag: false })
    if (registryUrl && registryUrl !== feedUrl) list.push({ src: registryUrl, isFlag: false })
    // Sanctioned local asset (the West Indies flag) — ours, reliable, no feed needed.
    const local = resolveLocalVisual(name)
    if (local?.kind === 'asset') list.push({ src: local.src, isFlag: true })
    // A feed-verified flag is a legitimate national-team badge — allowed to carry the slot when no crest exists.
    if (flag && flag !== feedUrl && flag !== registryUrl) {
      list.push({ src: flag, isFlag: true })
      list.push({ src: proxyFeed(flag), isFlag: true })
    }
    return list
  }, [imageUrl, flagUrl, flagHighResUrl, assetKey, name])

  // Reset before rendering a changed chain, not after a cached image's load event.
  const chainKey = JSON.stringify(candidates)
  const [previousChain, setPreviousChain] = useState(chainKey)
  if (previousChain !== chainKey) {
    setPreviousChain(chainKey)
    setIdx(0)
    setLoadedSrc(null)
  }

  const local = resolveLocalVisual(name)
  const shield = local?.kind === 'shield' ? local.shield : null
  const current = candidates[idx] ?? null
  const src = current?.src ?? null
  const isFlag = current?.isFlag ?? false
  const width = Math.round(px * 1.5)
  const label = name || short || 'Unknown team'
  const hue = hueFromKey(assetKey || label)

  // Decorative: the team's visible name sits beside this in every surface, so the
  // badge carries no independent accessible name (spec §4). Initials are text only.
  const monogram = (
    <span
      aria-hidden="true"
      title="Fallback badge – not an official crest"
      style={{
        width,
        height: px,
        backgroundColor: `hsl(${hue} 38% 30%)`,
        fontSize: Math.round(px * 0.34),
      }}
      className="inline-flex h-full w-full select-none items-center justify-center rounded-full font-sans font-bold text-white/95 ring-1 ring-black/15"
    >
      {initials(short ?? '', name)}
    </span>
  )

  return (
    <span className={`relative inline-flex align-middle items-center justify-center shrink-0 overflow-hidden ${isFlag ? 'rounded-sm' : 'rounded-full'} ${className}`} style={{ width, height: px }}>
      {monogram}
      {!src && shield ? (
        <span aria-hidden="true" className="absolute inset-0">
          <ShieldMark shield={shield} size={px} />
        </span>
      ) : null}
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- API hosts are not in next/image config by design
        <img
          key={src}
          src={src}
          alt=""
          width={width}
          height={px}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          style={{ width, height: px, objectFit: 'contain', opacity: loadedSrc === src ? 1 : 0 }}
          className={`mark-fade absolute inset-0 bg-card ${isFlag ? 'rounded-sm' : 'rounded-full'}`}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setIdx((i) => i + 1)}
        />
      ) : null}
    </span>
  )
}
