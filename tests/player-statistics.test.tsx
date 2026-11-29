// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import { PlayerStatistics } from '@/components/match/PlayerStatistics'
import type { ScorecardView } from '@/lib/api/normalize'
afterEach(cleanup)
it('changes batter scoring mix on selection and does not fabricate spatial charts',()=>{
  const view = { innings:[{inningsId:1,team:'Test team',batsmen:[{id:'1',name:'First batter',runs:16,balls:16,fours:1,sixes:1,strikeRate:100},{id:'2',name:'Second batter',runs:1,balls:6,fours:0,sixes:0,strikeRate:16.67}],bowlers:[{id:'3',name:'Test bowler',overs:'4',maidens:0,runs:30,wickets:0,economy:7.5,wides:null}]}] } as unknown as ScorecardView
  render(<PlayerStatistics scorecard={view} />)
  expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Sixes: 6 runs')
  fireEvent.change(screen.getByLabelText('Batter'),{target:{value:'2'}})
  expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Other bat runs: 1 runs')
  expect(screen.getByText(/no verified pitch coordinates/)).toBeTruthy()
  expect(screen.getByText(/not necessarily the two players/)).toBeTruthy()
})
