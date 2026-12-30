import { describe, it, expect } from 'vitest'
import { weekStatus } from './week-status.js'

const S = { routines: [{ id: 'r', name: 'Push', ex: [] }], week: { 0: 'r', 1: 'r', 2: 'r', 3: 'r', 4: 'r', 5: 'r', 6: 'r' }, dayPlan: {}, workouts: [{ d: '2026-12-28' }] }

describe('weekStatus', () => {
  it('tells done, skipped and planned apart', () => {
    expect(weekStatus(S, ['2026-12-28', '2026-12-29', '2026-12-30'], '2026-12-30')).toEqual(['done', 'skipped', 'planned'])
  })
  it('skips nothing before the first log', () => {
    expect(weekStatus(S, ['2026-12-27'], '2026-12-30')).toEqual(['rest'])
  })
})
