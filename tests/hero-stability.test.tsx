// @vitest-environment jsdom
import {it,expect,afterEach} from 'vitest'
import {render,cleanup,fireEvent} from '@testing-library/react'
import {HeroMatch} from '@/components/HeroMatch'
import {normalizeMatch} from '@/lib/api/normalize'
afterEach(cleanup)
it('preserves loaded flag DOM nodes when live scores update',()=>{
 const match=normalizeMatch({matchId:'123',source:'espn-site',team1:{id:'6',name:'India',flagUrl:'https://flagcdn.com/w40/in.png'},team2:{id:'5',name:'New Zealand'},scores:[{teamId:'6',team:'India',score:'132/2 (21.2/50 ov, target 217)'}]})!
 const v=render(<HeroMatch match={match} />)
 const image=v.container.querySelector('img')!
 fireEvent.load(image)
 v.rerender(<HeroMatch match={{...match,scores:match.scores.map(s=>({...s,score:'133/2 (21.3/50 ov, target 217)'}))}} />)
 expect(v.container.querySelector('img')).toBe(image)
 expect(image.style.opacity).toBe('1')
})
