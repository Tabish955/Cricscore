// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { TeamBadge } from '@/components/TeamBadge'
import { normalizeMatch } from '@/lib/api/normalize'
import { reconcileMatchAssets } from '@/lib/teamAssets'
afterEach(cleanup)
it('keeps a loaded image visible across same-input rerenders', () => {
  const props = { assetKey: 'espn:6', name: 'India', imageUrl: 'https://a.espncdn.com/india.png' }
  const v = render(<TeamBadge {...props} />)
  fireEvent.load(v.container.querySelector('img')!)
  v.rerender(<TeamBadge {...props} />)
  expect(v.container.querySelector('img')!.style.opacity).toBe('1')
})
it('new source must load before appearing', () => {
  const v = render(<TeamBadge assetKey="espn:6" name="India" imageUrl="https://a.espncdn.com/one.png" />)
  fireEvent.load(v.container.querySelector('img')!)
  v.rerender(<TeamBadge assetKey="espn:5" name="New Zealand" imageUrl="https://a.espncdn.com/two.png" />)
  expect(v.container.querySelector('img')!.style.opacity).toBe('0')
  fireEvent.load(v.container.querySelector('img')!)
  expect(v.container.querySelector('img')!.style.opacity).toBe('1')
})
const fixture = () => normalizeMatch({ matchId: '123', team1: { id: '6', name: 'India' }, team2: { id: '5', name: 'New Zealand' } })!
it('reconciles late list assets only by exact team ID', () => {
  const detail = fixture(); const list = fixture()
  list.team1!.imageUrl = 'https://a.espncdn.com/india.png'
  expect(reconcileMatchAssets(detail, list).team1!.imageUrl).toBe(list.team1!.imageUrl)
  list.matchId = '456'
  expect(reconcileMatchAssets(detail, list)).toBe(detail)
})
it('does not borrow across providers or ambiguous team IDs', () => {
  const detail = fixture(); const list = fixture()
  detail.provider = 'espn'; list.provider = 'cb'
  expect(reconcileMatchAssets(detail, list)).toBe(detail)
  list.provider = detail.provider; list.team2 = list.team1
  list.team1!.imageUrl = 'https://a.espncdn.com/india.png'
  expect(reconcileMatchAssets(detail, list).team1!.imageUrl).toBeNull()
})

it('keeps slot dimensions unchanged through flag failures, crests and initials',()=>{
 const v=render(<TeamBadge assetKey="espn:6" name="India" flagUrl="https://flagcdn.com/w40/in.png" imageUrl="https://a.espncdn.com/i/teamlogos/cricket/500/6.png" />)
 const slot=v.container.firstElementChild as HTMLElement
 const dimensions=slot.getAttribute('style')
 for(let i=0;i<4;i++){const img=v.container.querySelector('img');if(img)fireEvent.error(img)}
 expect(slot.getAttribute('style')).toBe(dimensions)
})
