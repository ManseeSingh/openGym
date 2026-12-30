import { useStore } from '../store/useStore.js'
import { Button, Segmented } from './ui.jsx'
import Stepper from './Stepper.jsx'
import CardHead from './CardHead.jsx'
import { todayISO, isoOf } from '../lib/format.ts'
import { lastBW } from '../lib/history.ts'
import { LB_TO_KG } from '../lib/recovery.ts'
import { formOf } from '../lib/daily-form.js'
import { recoveryTips } from '../lib/goal-recovery.js'

// Gift edition: recovery for the chosen goal, with a quiet drink tap. No counts, streaks or warnings.
const GOAL_OPTIONS = [
  { value: 'muscle', label: 'Muscle' }, { value: 'fat', label: 'Fat loss' },
  { value: 'strength', label: 'Strength' }, { value: 'endurance', label: 'Stamina' },
]

export default function GoalRecovery({ S }) {
  const update = useStore(s => s.update)
  const today = todayISO()
  const yesterday = isoOf(new Date(Date.now() - 86400000))
  const bw = lastBW(S)
  const weightKg = bw && bw.w > 0 ? (S.unit === 'lb' ? bw.w * LB_TO_KG : bw.w) : undefined
  const workouts = (S.workouts || []).filter(w => w?.d === today)
  const drankToday = !!S.drinks?.[today]
  const tips = recoveryTips({
    goal: S.recoveryGoal || 'muscle', weightKg, heightCm: Number(S.heightCm) || undefined, workouts,
    sleepRating: formOf(S, today)?.sleep ?? null, drank: drankToday || !!S.drinks?.[yesterday],
  })
  const toggleDrink = () => update(s => {
    const next = { ...(s.drinks || {}) }
    if (next[today]) delete next[today]
    else next[today] = true
    s.drinks = next
  })
  return <div className="card">
    <CardHead icon="moon" tint="var(--green)" eyebrow="For your goal" title="Recovery today" />
    <Segmented className="seg-inline" options={GOAL_OPTIONS} value={S.recoveryGoal || 'muscle'} onChange={v => update(s => { s.recoveryGoal = v })} />
    {/* Saved on leaving the box, so a half-typed "1" never counts as a height. */}
    {!(Number(S.heightCm) > 0) && <label>Your height (cm)
      <input className="input" type="number" inputMode="numeric" min="100" max="250"
        onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
        onBlur={e => { const v = Number(e.target.value); if (v >= 100 && v <= 250) update(s => { s.heightCm = v }) }} />
    </label>}
    {Number(S.heightCm) > 0 && <Stepper label="Height (cm)" value={Number(S.heightCm)} step={1} onChange={v => update(s => { if (v > 0) s.heightCm = v })} />}
    {!weightKg && <div className="small muted">Add your body weight to see a protein range.</div>}
    <ul className="small">{tips.map(x => <li key={x}>{x}</li>)}</ul>
    <Button size="sm" variant="ghost" className="dim" aria-pressed={drankToday} onClick={toggleDrink}>{drankToday ? 'Drink noted (undo)' : 'Had a drink'}</Button>
    <div className="small dim">General tips, not medical advice.</div>
  </div>
}
