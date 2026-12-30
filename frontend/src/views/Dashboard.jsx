// Gift edition home: one hero, one action, then this week, body weight and recovery.
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { Button } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'
import GoalRecovery from '../components/GoalRecovery.jsx'
import { bwSheet } from '../sheets.jsx'
import { effectiveRoutines, lastBW } from '../lib/history.ts'
import { todayISO, isoOf, weekStartOf, weekDayOffset, fmtNum, fmtDate } from '../lib/format.ts'
import { weekStatus } from '../lib/week-status.js'

const WORD = { done: 'Done', skipped: 'Skipped', planned: 'Planned', rest: 'Rest' }

export default function Dashboard() {
  const S = useStore(s => s.S)
  const nav = useNavigate()
  const now = new Date()
  const today = todayISO()
  const ws = weekStartOf(S)
  const start = new Date(now)
  start.setDate(now.getDate() - weekDayOffset(now.getDay(), ws))
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d })
  const status = weekStatus(S, days.map(isoOf), today)
  const count = k => status.filter(x => x === k).length
  const plan = effectiveRoutines(S, today).map(r => r.name).join(' + ')
  const logged = (S.workouts || []).some(w => w.d === today)
  const bw = lastBW(S)
  const tip = count('skipped') ? 'Move a missed session to a rest day.' : count('done') ? 'You are on track.' : 'Start with one session.'

  return <div className="narrow gift">
    <header className="hero">
      <button className="iconbtn hero-gear" onClick={() => nav('/settings')} aria-label="Settings"><Icon name="gear" /></button>
      <p>Manoj&apos;s Tracker · {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1>{logged ? 'Nice work, Manoj' : plan ? `${plan} today` : 'Rest day, Manoj'}</h1>
      <Button variant="primary" icon="plus" onClick={() => nav('/log')}>Log workout</Button>
    </header>

    <section className="card">
      <h2>This week</h2>
      <ol className="week-dots">
        {days.map((d, i) => <li key={i} className={status[i] + (isoOf(d) === today ? ' today' : '')}>
          <span aria-hidden="true">{d.toLocaleDateString('en-IN', { weekday: 'narrow' })}</span>
          <i aria-label={`${d.toLocaleDateString('en-IN', { weekday: 'long' })}: ${WORD[status[i]]}`} role="img">{status[i] === 'done' ? '✓' : status[i] === 'skipped' ? '×' : d.getDate()}</i>
        </li>)}
      </ol>
      <p className="stat">{count('done')} done · {count('skipped')} skipped · {count('planned')} to go</p>
      <p className="muted">{tip}</p>
    </section>

    <section className="card gift-row">
      <div>
        <h2>Body weight</h2>
        <p className="stat">{bw ? `${fmtNum(bw.w)} ${S.unit}` : 'Not logged yet'}</p>
        {bw && <p className="muted">{fmtDate(bw.d, true)}</p>}
      </div>
      <Button size="sm" variant="tinted" onClick={() => bwSheet()}>Log weight</Button>
    </section>

    <GoalRecovery S={S} />
  </div>
}
