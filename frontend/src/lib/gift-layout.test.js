import { describe, it, expect, vi } from 'vitest'
vi.mock('./gift.js', () => ({ GIFT: true }))
const { cardState, setCardState, resetLayout } = await import('./page-layout.js')

describe('gift Stats cards', () => {
  it('start hidden, can be shown, and Reset hides them again', () => {
    const s = {}
    expect(cardState(s, 'stats', 'activity')).toBe('hidden')
    setCardState(s, 'stats', 'activity', 'shown')
    expect(cardState(s, 'stats', 'activity')).toBe('shown')
    expect(cardState(s, 'stats', 'dailyform')).toBe('hidden')
    resetLayout(s, 'stats')
    expect(cardState(s, 'stats', 'activity')).toBe('hidden')
  })
})
