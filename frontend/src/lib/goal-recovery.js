// Gift edition: general recovery tips from the goal, body weight, height, the workout done,
// last night's sleep rating and whether there was a drink. General fitness guidance, not medical.
import { loadOfWorkouts } from './muscles.ts'

export const GOALS = ['muscle', 'fat', 'strength', 'endurance']

// Grams of protein per kg of body weight per day, common sports-nutrition ranges.
const PROTEIN = { muscle: [1.6, 2], fat: [1.6, 2], strength: [1.6, 2], endurance: [1.2, 1.6] }

const GOAL_TIP = {
  muscle: 'Spread protein over 3 or 4 meals, and give a hard-trained muscle about 48 hours before loading it heavily again.',
  fat: 'While losing fat, keep protein up and keep meals regular. An easy walk is a good recovery day.',
  strength: 'Rest longer between heavy sessions for the same lifts, and put sleep first.',
  endurance: 'Refill with carbohydrates and fluids after longer sessions, and keep some days easy.',
}

const NAMES = {
  chest: 'chest', lats: 'back', 'upper-back': 'back', 'lower-back': 'lower back', trapezius: 'traps',
  'front-delts': 'shoulders', 'side-delts': 'shoulders', 'rear-delts': 'shoulders', biceps: 'biceps',
  triceps: 'triceps', forearm: 'forearms', abs: 'core', obliques: 'core', quadriceps: 'quads',
  hamstring: 'hamstrings', gluteal: 'glutes', calves: 'calves',
}

/** Protein range in grams. Above BMI 30 it is worked out from the weight at BMI 25. */
export function proteinRange(goal, weightKg, heightCm) {
  if (!PROTEIN[goal] || !(weightKg > 0)) return null
  let kg = weightKg
  if (heightCm > 0) {
    const m2 = (heightCm / 100) ** 2
    if (weightKg / m2 > 30) kg = 25 * m2
  }
  return PROTEIN[goal].map(g => Math.round((kg * g) / 5) * 5)
}

/** The body parts with the most sets in these workouts, at most three. */
export function workedParts(workouts) {
  const load = loadOfWorkouts(workouts || [])
  const names = Object.entries(load).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]).map(([k]) => NAMES[k] || k)
  return [...new Set(names)].slice(0, 3)
}

export function recoveryTips({ goal, weightKg, heightCm, workouts = [], sleepRating = null, drank = false }) {
  const tips = []
  const parts = workedParts(workouts)
  if (parts.length) tips.push(`You worked your ${parts.join(', ')}. Go easier on ${parts.length > 1 ? 'these' : 'this'} tomorrow.`)
  else if (workouts.length) tips.push('Nice session. Ease off with a few minutes of gentle movement.')
  if (GOAL_TIP[goal]) tips.push(GOAL_TIP[goal])
  const p = proteinRange(goal, weightKg, heightCm)
  if (p) tips.push(`Aim for roughly ${p[0]} to ${p[1]} g of protein today.`)
  if (sleepRating != null && sleepRating <= 2) tips.push('Short night. A lighter session is a good choice today.')
  else tips.push('Aim for 7 to 9 hours of sleep tonight.')
  if (drank) tips.push('Have some water and a proper meal. If you feel rough, keep training light.')
  return tips
}
