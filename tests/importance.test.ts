import {it,expect} from 'vitest'
import {sortByImportance,matchImportance} from '@/lib/importance'
it('follows the requested sequence, with U19 ICC events below emerging and PSL first among leagues',()=>{
 const names=['Ranji Trophy','IPL','PSL','ICC U19 World Cup','Asia Cup Rising Stars','England tour of Pakistan','Unknown']
 expect(sortByImportance(names.map(seriesName=>({seriesName}))).map(m=>m.seriesName)).toEqual([names[5],names[4],names[3],names[2],names[1],names[0],names[6]])
})
it('preserves ties without mutating the input',()=>{
 const rows=[{seriesName:'Big Bash League'},{seriesName:'IPL'}]
 expect(sortByImportance(rows)).toEqual(rows)
 expect(matchImportance({seriesName:'International League T20'})).toBeLessThan(matchImportance({seriesName:'England tour of Pakistan'}))
})
it('recognises A and Lions representatives even without a tour title',()=>{
 expect(matchImportance({team1:{name:'South Africa A'},team2:{name:'England Lions'}})).toBe(80)
 expect(matchImportance({seriesName:'England Women U19 tour of India'})).toBe(70)
})
