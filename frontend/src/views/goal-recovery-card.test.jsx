// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import GoalRecovery from '../components/GoalRecovery.jsx'
import { useStore } from '../store/useStore.js'
import { todayISO } from '../lib/format.ts'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('GoalRecovery card', () => {
  it('notes and undoes a drink', () => {
    const el = document.createElement('div'); document.body.appendChild(el)
    const root = createRoot(el)
    function Card() { return <GoalRecovery S={useStore(s => s.S)} /> }
    act(() => root.render(<Card />))
    const btn = () => [...el.querySelectorAll('button')].find(b => /drink/i.test(b.textContent))
    act(() => btn().click())
    expect(useStore.getState().S.drinks[todayISO()]).toBe(true)
    expect(el.textContent).toMatch(/water/)
    act(() => btn().click())
    expect(useStore.getState().S.drinks[todayISO()]).toBeUndefined()
    act(() => root.unmount())
  })
})
