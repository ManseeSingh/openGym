// Gift edition: record a finished workout. Tap a body part, pick an exercise, type the sets. No timers.
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import BodyMap from '../components/BodyMap.jsx'
import { Button } from '../components/ui.jsx'
import { allExercises, isCardio, isHold } from '../lib/exercises.ts'
import { MUSCLE_NAME, musclesOf } from '../lib/muscles.ts'
import { buildLoggedWorkout, appendLoggedWorkout, findDuplicate } from '../lib/log-workout.ts'
import { todayISO, capFirst } from '../lib/format.ts'

const WHOLE = 'whole'
const byName = (a, b) => a.n.localeCompare(b.n)

export default function Log() {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const [part, setPart] = useState(null)
  const [origin, setOrigin] = useState('50% 50%')
  const [exId, setExId] = useState('')
  const [form, setForm] = useState({ sets: 3, reps: 10, weight: '', minutes: 20 })
  const [list, setList] = useState([])
  const [date, setDate] = useState(todayISO())

  const catalog = useMemo(() => allExercises(S), [S.customEx])
  const options = useMemo(() => {
    if (!part) return []
    return catalog.filter(e => part === WHOLE ? e.bp === 'cardio' || e.bp === 'full body' : musclesOf(e)[part] >= 1).sort(byName)
  }, [catalog, part])
  const used = useMemo(() => {
    const ids = new Set((S.workouts || []).flatMap(w => (w.entries || []).map(e => e.id)))
    return options.filter(e => ids.has(e.id))
  }, [options, S.workouts])
  const ex = options.find(e => e.id === exId)
  const cardio = ex && isCardio(ex)
  const hold = ex && isHold(ex)

  const choose = p => { setPart(p); setExId('') }
  // Where the finger landed, so the zoom goes toward that part.
  const aim = e => {
    const box = e.currentTarget.getBoundingClientRect()
    if (e.clientX) setOrigin(`${((e.clientX - box.left) / box.width) * 100}% ${((e.clientY - box.top) / box.height) * 100}%`)
  }
  const add = () => {
    const n = Math.min(20, Math.max(1, Math.round(Number(form.sets) || 1)))
    const set = cardio ? { minutes: Number(form.minutes) }
      : { [hold ? 'seconds' : 'reps']: Number(form.reps), ...(Number(form.weight) > 0 ? { weight: Number(form.weight) } : {}) }
    setList([...list, { exercise: ex.id, name: capFirst(ex.n), sets: cardio ? [set] : Array.from({ length: n }, () => set) }])
    setExId('')
  }
  const save = () => {
    const st = useStore.getState().S
    const built = buildLoggedWorkout(st, { date, name: 'Workout', exercises: list.map(({ exercise, sets }) => ({ exercise, sets })) })
    if (built.problems) return toast('Check the numbers and the date.')
    if (findDuplicate(st, built.workout)) return toast('That workout is already saved.')
    update(s => { appendLoggedWorkout(s, built) })
    toast('Workout saved')
    nav('/home')
  }
  const field = (key, label) => <label>{label}
    <input className="input" type="number" inputMode="decimal" min="0" value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
  </label>

  return <div className="narrow gift">
    <div className="hdr"><div><h1>Log workout</h1><div className="sub">{part ? (part === WHOLE ? 'Whole body and cardio' : MUSCLE_NAME[part]) : 'Tap what you trained'}</div></div></div>
    <div className="zoom" onClickCapture={aim}>
      <div className={'zoom-in' + (part && part !== WHOLE ? ' on' : '')} style={{ transformOrigin: origin }}>
        <BodyMap body={S.body} selected={part} onMuscle={choose} />
      </div>
    </div>
    <div className="zoom-actions">
      <Button size="sm" variant={part === WHOLE ? 'primary' : 'tinted'} onClick={() => choose(WHOLE)}>Whole body / cardio</Button>
      {part && <Button size="sm" variant="ghost" onClick={() => choose(null)}>Zoom out</Button>}
    </div>

    {part && <section className="card">
      <label>Exercise
        <select className="input" value={exId} onChange={e => setExId(e.target.value)}>
          <option value="">Choose from {options.length}</option>
          {used.length > 0 && <optgroup label="Done before">{used.map(e => <option key={e.id} value={e.id}>{capFirst(e.n)}</option>)}</optgroup>}
          <optgroup label="All">{options.map(e => <option key={e.id} value={e.id}>{capFirst(e.n)}</option>)}</optgroup>
        </select>
      </label>
      {ex && <>
        <div className="fields">
          {cardio ? field('minutes', 'Minutes') : <>{field('sets', 'Sets')}{field('reps', hold ? 'Seconds' : 'Reps')}{field('weight', `Weight (${S.unit})`)}</>}
        </div>
        <Button variant="tinted" onClick={add}>Add exercise</Button>
      </>}
    </section>}

    {list.length > 0 && <section className="card">
      <h2>This workout</h2>
      <ul className="picked">{list.map((x, i) => <li key={i}>
        <span>{x.name}<small>{x.sets[0].minutes ? `${x.sets[0].minutes} min` : `${x.sets.length} × ${x.sets[0].reps ?? x.sets[0].seconds + ' s'}${x.sets[0].weight ? ` · ${x.sets[0].weight} ${S.unit}` : ''}`}</small></span>
        <Button size="sm" variant="ghost" onClick={() => setList(list.filter((_, j) => j !== i))} aria-label={'Remove ' + x.name}>Remove</Button>
      </li>)}</ul>
      <label>Date<input className="input" type="date" max={todayISO()} value={date} onChange={e => setDate(e.target.value)} /></label>
      <Button variant="primary" onClick={save}>Save workout</Button>
    </section>}
  </div>
}
