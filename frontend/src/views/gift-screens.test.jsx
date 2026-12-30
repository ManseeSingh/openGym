// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import Log from './Log.jsx'
import Dashboard from './Dashboard.jsx'
import { useStore } from '../store/useStore.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
const mount = node => {
  const el = document.createElement('div'); document.body.appendChild(el)
  const root = createRoot(el)
  act(() => root.render(<MemoryRouter>{node}</MemoryRouter>))
  return el
}
const click = (el, re) => act(() => [...el.querySelectorAll('button')].find(b => re.test(b.textContent)).click())

describe('gift screens', () => {
  it('logs a cardio session without a timer', () => {
    const el = mount(<Log />)
    click(el, /cardio/i)
    const select = el.querySelector('select')
    act(() => { select.value = select.querySelectorAll('option')[1].value; select.dispatchEvent(new Event('change', { bubbles: true })) })
    click(el, /Add exercise/)
    click(el, /Save workout/)
    expect(useStore.getState().S.workouts).toHaveLength(1)
    expect(useStore.getState().S.active).toBeFalsy()
  })
  it('shows the week on the dashboard', () => {
    expect(mount(<Dashboard />).textContent).toMatch(/1 done/)
  })
})
