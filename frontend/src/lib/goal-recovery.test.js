import { describe, it, expect } from 'vitest'
import { proteinRange, recoveryTips } from './goal-recovery.js'

describe('goal recovery tips', () => {
  it('works protein out from the goal and weight', () => {
    expect(proteinRange('muscle', 75, 178)).toEqual([120, 150])
    expect(proteinRange('endurance', 75, 178)).toEqual([90, 120])
  })
  it('uses a height-based weight above BMI 30', () => {
    expect(proteinRange('fat', 120, 170)).toEqual([115, 145])
  })
  it('says nothing about protein without a goal or weight', () => {
    expect(proteinRange(undefined, 75)).toBeNull()
    expect(proteinRange('fat', undefined)).toBeNull()
  })
  it('mentions a drink only when there was one, gently', () => {
    expect(recoveryTips({ goal: 'fat' }).join(' ')).not.toMatch(/water/)
    expect(recoveryTips({ drank: true }).join(' ')).toMatch(/water/)
  })
  it('suggests a lighter day after poor sleep', () => {
    expect(recoveryTips({ sleepRating: 1 }).join(' ')).toMatch(/lighter/)
  })
})
