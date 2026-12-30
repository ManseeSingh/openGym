import { effectiveRoutines } from './history.ts'

/** Each date's status: 'done', 'skipped' (planned, past, not done, since the first log), 'planned' or 'rest'. */
export function weekStatus(S, isos, today) {
  const done = new Set((S.workouts || []).map(w => w.d))
  const first = [...done].sort()[0]
  return isos.map(iso => {
    if (done.has(iso)) return 'done'
    if (!effectiveRoutines(S, iso).length) return 'rest'
    if (iso >= today) return 'planned'
    return first && iso > first ? 'skipped' : 'rest'
  })
}
