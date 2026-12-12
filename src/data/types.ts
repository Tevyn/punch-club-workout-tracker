import type { MuscleXp } from './muscles'

export interface SetEntry {
  weight: number
  reps: number
}

export interface SessionSet extends SetEntry {
  done: boolean
}

export interface ExerciseEntry<S extends SetEntry = SetEntry> {
  exerciseId: string
  sets: S[]
}

/** A template stores the weights/reps from the last time it was performed. */
export interface Template {
  id: string
  name: string
  exercises: ExerciseEntry[]
}

export interface ActiveSession {
  templateId: string
  startedAt: number
  exercises: ExerciseEntry<SessionSet>[]
}

export interface CompletedSession {
  id: string
  templateId: string
  templateName: string
  startedAt: number
  endedAt: number
  /** Completed sets only. */
  exercises: ExerciseEntry[]
  /** Frozen at finish so library changes don't rewrite history. */
  xp: MuscleXp
}

export interface Settings {
  unit: 'lb'
  sound: boolean
}

export interface AppState {
  version: 1
  templates: Template[]
  rotation: { templateIds: string[]; next: number }
  active: ActiveSession | null
  history: CompletedSession[]
  settings: Settings
}
