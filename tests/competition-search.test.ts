import {it,expect} from 'vitest'
import {matchesCompetition} from '@/lib/competition-search'
it('matches IPL, PSL and mens BBL without aliasing IDs or confusing women',()=>{
 expect(matchesCompetition('Indian Premier League 2024','IPL')).toBe(true)
 expect(matchesCompetition('Pakistan Super League, 2024','PSL')).toBe(true)
 expect(matchesCompetition('Big Bash League 2024-25','Mens BBL')).toBe(true)
 expect(matchesCompetition('Womens Big Bash League 2024','Mens BBL')).toBe(false)
 expect(matchesCompetition('Womens Big Bash League 2024','WBBL')).toBe(true)
})
