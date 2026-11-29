// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'
import { normalizeMatchDetail } from '@/lib/api/normalize'
import { OverviewNotices } from '@/components/match/MatchCenter'
afterEach(cleanup)
it('retains published metadata and renders it instead of the obsolete blanket notice',()=>{
  const match=normalizeMatchDetail({success:true,result:{match:{matchId:'123',venue:{ground:'Published Stadium',city:'Doha',country:'Qatar',capacity:13000},team1:{id:'6',name:'India'},team2:{id:'7',name:'England'},toss:{winnerTeamId:'6',choice:'bat'},officials:{umpires:['First Umpire','Second Umpire'],tvUmpire:'TV Official',referee:'Match Referee'},pitch:null}}})!
  render(<OverviewNotices match={match} canDeepDive />)
  expect(screen.getByText('India elected to bat first')).toBeTruthy()
  expect(screen.getByText('First Umpire, Second Umpire')).toBeTruthy()
  expect(screen.getByText('TV Official')).toBeTruthy()
  expect(match.venueCapacity).toBe('13000')
  const venue=within(screen.getByRole('region',{name:'Venue details'}))
  expect(venue.getByText('Published Stadium')).toBeTruthy()
  expect(venue.getByText('Doha')).toBeTruthy()
  expect(venue.getByText('13000')).toBeTruthy()
  expect(screen.queryByText(/What this page can show/)).toBeNull()
  expect(screen.queryByText(/not shown/)).toBeNull()
})
