// @vitest-environment jsdom
import {it,expect,vi,afterEach} from 'vitest'
import {render,screen,fireEvent,cleanup} from '@testing-library/react'
import {FetchStatus} from '@/components/FetchStatus'
afterEach(cleanup)
it('does not restart requests when refresh is already in flight',()=>{
 const refresh=vi.fn();const {rerender}=render(<FetchStatus lastOkMs={null} isFetching={true} isStale={false} onRefresh={refresh} />)
 fireEvent.click(screen.getByRole('button'));fireEvent.click(screen.getByRole('button'))
 expect(refresh).not.toHaveBeenCalled()
 rerender(<FetchStatus lastOkMs={null} isFetching={false} isStale={false} onRefresh={refresh} />)
 fireEvent.click(screen.getByRole('button'));expect(refresh).toHaveBeenCalledTimes(1)
})
