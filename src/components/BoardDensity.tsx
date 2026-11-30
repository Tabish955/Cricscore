'use client'

import { useEffect, useState } from 'react'

/** A local display preference, not a change to match coverage or polling. */
export function BoardDensity() {
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    try { setCompact(localStorage.getItem('cricline:compact-board') === '1') } catch { /* Storage is optional. */ }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.boardDensity = compact ? 'compact' : 'comfortable'
    return () => { delete document.documentElement.dataset.boardDensity }
  }, [compact])
  function toggle() {
    const next = !compact
    setCompact(next)
    try { localStorage.setItem('cricline:compact-board', next ? '1' : '0') } catch { /* Private browsing. */ }
  }
  return <button type="button" onClick={toggle} aria-pressed={compact} className="board-density inline-flex min-h-[44px] items-center gap-2 rounded-md border border-edge bg-white px-3 text-xs font-semibold text-pine-950 hover:bg-slate-50">
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3" width="14" height="5" rx="1"/><rect x="3" y="12" width="14" height="5" rx="1"/></svg>
    Compact view
  </button>
}
