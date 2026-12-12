import type { Exercise } from './exercises'
import { getExercise } from './exercises'
import { MUSCLES, emptyMuscleMap, type MuscleId, type MuscleMap, type MuscleXp } from './muscles'
import type { AppState, ExerciseEntry, SessionSet, SetEntry } from './types'

export const SECONDARY_FACTOR = 0.5

/** XP for one set: volume (weight × reps) to primaries, half to secondaries. */
export function setXp(ex: Exercise, set: SetEntry): MuscleXp {
  const vol = Math.max(0, set.weight) * Math.max(0, set.reps)
  const out: MuscleXp = {}
  for (const m of ex.secondary) out[m] = Math.round(vol * SECONDARY_FACTOR)
  for (const m of ex.primary) out[m] = vol
  return out
}

export function addXp(into: MuscleXp, add: MuscleXp): MuscleXp {
  for (const m of Object.keys(add) as MuscleId[]) into[m] = (into[m] ?? 0) + (add[m] ?? 0)
  return into
}

export function entriesXp(exercises: ExerciseEntry<SetEntry | SessionSet>[], onlyDone: boolean): MuscleXp {
  const out: MuscleXp = {}
  for (const e of exercises) {
    const ex = getExercise(e.exerciseId)
    for (const s of e.sets) {
      if (onlyDone && !(s as SessionSet).done) continue
      addXp(out, setXp(ex, s))
    }
  }
  return out
}

/** Lifetime XP per muscle: frozen history plus confirmed sets in the active session. */
export function totalXp(state: AppState): MuscleMap<number> {
  const out = emptyMuscleMap(0)
  for (const h of state.history) addXp(out, h.xp)
  if (state.active) addXp(out, entriesXp(state.active.exercises, true))
  return out
}

/** Total XP required to reach `level` (level 1 = 0). */
export function xpForLevel(level: number): number {
  return Math.round(2000 * Math.pow(Math.max(0, level - 1), 1.5))
}

export interface LevelInfo {
  level: number
  into: number
  span: number
  progress: number
}

export function levelInfo(xp: number): LevelInfo {
  let level = 1
  while (xp >= xpForLevel(level + 1)) level++
  const base = xpForLevel(level)
  const span = xpForLevel(level + 1) - base
  return { level, into: xp - base, span, progress: (xp - base) / span }
}

export function totalLevel(xp: MuscleMap<number>): number {
  return MUSCLES.reduce((sum, m) => sum + levelInfo(xp[m]).level, 0)
}
