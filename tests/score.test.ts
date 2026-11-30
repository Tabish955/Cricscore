import { describe, expect, it } from 'vitest'
import { parseScoreText, splitScoreForDisplay, scoreForTeam } from '@/lib/score'

describe('parseScoreText', () => {
  it('parses a plain score with wickets', () => {
    expect(parseScoreText('207/4')).toEqual({ runs: 207, wickets: 4 })
  })
  it('parses a bare runs figure', () => {
    expect(parseScoreText('198')).toEqual({ runs: 198, wickets: 0 })
  })
  it('parses the leading figure when chase context is embedded', () => {
    expect(parseScoreText('265/1 (35.1/50 ov, target 318)')).toEqual({ runs: 265, wickets: 1 })
    expect(parseScoreText('90/3 (36 ov, target 199)')).toEqual({ runs: 90, wickets: 3 })
    expect(parseScoreText('28/1 (2.6/20 ov, target 208)')).toEqual({ runs: 28, wickets: 1 })
  })
  it('parses slow over formats with spaces around the slash', () => {
    expect(parseScoreText('134 / 2')).toEqual({ runs: 134, wickets: 2 })
  })
  it('returns null for non-numeric scores', () => {
    expect(parseScoreText('Yet to bat')).toBeNull()
    expect(parseScoreText('')).toBeNull()
  })
})

describe('splitScoreForDisplay', () => {
  it('splits embedded chase context out of the figure', () => {
    expect(splitScoreForDisplay('265/1 (35.1/50 ov, target 318)')).toEqual({ main: '265/1', sub: '(35.1/50 ov, target 318)' })
    expect(splitScoreForDisplay('90/3 (36 ov, target 199)')).toEqual({ main: '90/3', sub: '(36 ov, target 199)' })
  })
  it('keeps a clean score whole', () => {
    expect(splitScoreForDisplay('207/4')).toEqual({ main: '207/4', sub: '' })
    expect(splitScoreForDisplay('359/3 (95 ov)')).toEqual({ main: '359/3', sub: '(95 ov)' })
  })
  it('normalises whitespace inside the figure', () => {
    expect(splitScoreForDisplay('134 / 2 (30 ov)')).toEqual({ main: '134/2', sub: '(30 ov)' })
  })
  it('passes through unparseable strings without inventing a split', () => {
    expect(splitScoreForDisplay('Yet to bat')).toEqual({ main: 'Yet to bat', sub: '' })
  })
})


describe('Test innings scoreboard', () => {
  it('keeps both innings and declaration prominent', () => {
    expect(splitScoreForDisplay('356 & 307/5d')).toEqual({ main: '356 & 307/5d', sub: '' })
    expect(splitScoreForDisplay('246 & 115/1 (52 ov, target 418)')).toEqual({ main: '246 & 115/1', sub: '(52 ov, target 418)' })
  })
  it('joins all innings by qualified team id in innings order', () => {
    const rows = [
      { teamId: 'espn:1', team: 'India', inningsId: 4, score: '115/1 (52 ov, target 418)', overs: '52', declared: false },
      { teamId: 'espn:1', team: 'India', inningsId: 2, score: '246', overs: '70', declared: false },
    ]
    expect(scoreForTeam(rows, { id: 'espn:1', name: 'India', short: 'IND' })).toMatchObject({score: '246 & 115/1 (52 ov, target 418)', overs: '52', inningsId: 4})
    expect(scoreForTeam(rows, { id: 'cb:1', name: 'India', short: 'IND' })).toBeNull()
  })
})
