// @vitest-environment jsdom
import { it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { RatesLine } from '@/components/RatesLine'
import { computeRates } from '@/lib/rates'
afterEach(cleanup)
const score = (runs: string, overs: string) => [{ inningsId:2,team:'Sri Lanka A',teamId:'3590',score:runs,overs,declared:false,target:217,ballLimit:300 }]
it('CRR and RRR change on the very same score rerender, without a rates query', () => {
  const {rerender} = render(<RatesLine scores={score('38/1','4.3')} />)
  expect(screen.getByText(/CRR/).textContent).toContain('CRR 8.44')
  expect(screen.getByText(/RRR/).textContent).toContain('3.93')
  rerender(<RatesLine scores={score('42/1','4.4')} />)
  expect(screen.getByText(/CRR/).textContent).toContain('CRR 9.00')
  expect(screen.getByText(/RRR/).textContent).toContain('3.86')
})
it('uses revised published target, not opponent total or guessed format allowance', () => {
  expect(computeRates('100/2','10',{target:130,ballLimit:90}).rrr).toBe(6)
  expect(computeRates('100/2','10').rrr).toBeNull()
  expect(computeRates('130/2','10',{target:130,ballLimit:90}).rrr).toBeNull()
  expect(computeRates('100/10','10',{target:130,ballLimit:90}).rrr).toBeNull()
})
it('can show required rate before first legal ball, while CRR is undefined',()=>{
  render(<RatesLine scores={score('0/0','0')} />)
  expect(screen.getByText(/RRR/).textContent).toContain('4.34')
  expect(screen.queryByText(/CRR/)).toBeNull()
})
