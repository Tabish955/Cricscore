// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { BoardDensity } from '@/components/BoardDensity'
afterEach(() => { cleanup(); localStorage.clear() })
it('toggles a persistent local preference and cleans up page styling', () => {
  const view = render(<BoardDensity />)
  const toggle = screen.getByRole('button', { name: 'Compact view' })
  expect(toggle.getAttribute('aria-pressed')).toBe('false')
  fireEvent.click(toggle)
  expect(toggle.getAttribute('aria-pressed')).toBe('true')
  expect(document.documentElement.dataset.boardDensity).toBe('compact')
  expect(localStorage.getItem('cricline:compact-board')).toBe('1')
  view.unmount()
  expect(document.documentElement.dataset.boardDensity).toBeUndefined()
  render(<BoardDensity />)
  expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('true')
})
