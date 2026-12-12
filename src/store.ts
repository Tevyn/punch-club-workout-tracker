import { useSyncExternalStore } from 'react'
import { DEFAULT_SET, getExercise } from './data/exercises'
import { load, reset, save } from './data/storage'
import type { AppState, ExerciseEntry, SetEntry, Template } from './data/types'
import { entriesXp } from './data/xp'

let state: AppState = load()
const listeners = new Set<() => void>()

export const getState = () => state

/** Clone, mutate, persist, notify. State is small, so structuredClone is fine. */
export function update(fn: (draft: AppState) => void): AppState {
  const draft = structuredClone(state)
  fn(draft)
  state = draft
  save(state)
  listeners.forEach((l) => l())
  return state
}

export function useAppState(): AppState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    getState,
  )
}

const uid = () => crypto.randomUUID()

export function nextTemplateId(s: AppState): string | null {
  const { templateIds, next } = s.rotation
  return templateIds.length ? templateIds[next % templateIds.length] : null
}

/** Most recent performed set for an exercise anywhere, used when adding it fresh. */
function lastSetFor(s: AppState, exerciseId: string): SetEntry {
  for (let i = s.history.length - 1; i >= 0; i--) {
    const e = s.history[i].exercises.find((x) => x.exerciseId === exerciseId)
    if (e?.sets.length) return { ...e.sets[e.sets.length - 1] }
  }
  return { ...DEFAULT_SET[getExercise(exerciseId).equipment] }
}

export function newEntry(s: AppState, exerciseId: string): ExerciseEntry {
  const set = lastSetFor(s, exerciseId)
  return { exerciseId, sets: [set, { ...set }, { ...set }] }
}

export const actions = {
  startSession(templateId: string) {
    update((d) => {
      const t = d.templates.find((x) => x.id === templateId)
      if (!t) return
      d.active = {
        templateId,
        startedAt: Date.now(),
        exercises: t.exercises.map((e) => ({
          exerciseId: e.exerciseId,
          sets: e.sets.map((s) => ({ ...s, done: false })),
        })),
      }
    })
  },

  /**
   * Freeze XP into history, write the session's shape and numbers back into the
   * template (so next time loads them), and advance the rotation past this template.
   */
  finishSession() {
    update((d) => {
      const a = d.active
      if (!a) return
      const t = d.templates.find((x) => x.id === a.templateId)
      const done = a.exercises
        .map((e) => ({ exerciseId: e.exerciseId, sets: e.sets.filter((s) => s.done).map(({ weight, reps }) => ({ weight, reps })) }))
        .filter((e) => e.sets.length)
      d.active = null
      // Nothing confirmed: treat as abandoned, leave template and rotation alone.
      if (!done.length) return
      d.history.push({
        id: uid(),
        templateId: a.templateId,
        templateName: t?.name ?? 'Workout',
        startedAt: a.startedAt,
        endedAt: Date.now(),
        exercises: done,
        xp: entriesXp(done, false),
      })
      if (t) {
        t.exercises = a.exercises.map((e) => ({
          exerciseId: e.exerciseId,
          sets: e.sets.map(({ weight, reps }) => ({ weight, reps })),
        }))
      }
      const idx = d.rotation.templateIds.indexOf(a.templateId, d.rotation.next)
      const at = idx >= 0 ? idx : d.rotation.templateIds.indexOf(a.templateId)
      if (at >= 0) d.rotation.next = (at + 1) % d.rotation.templateIds.length
    })
  },

  discardSession() {
    update((d) => {
      d.active = null
    })
  },

  createTemplate(): string {
    const id = uid()
    update((d) => {
      d.templates.push({ id, name: `Workout ${d.templates.length + 1}`, exercises: [] })
    })
    return id
  },

  deleteTemplate(id: string) {
    update((d) => {
      d.templates = d.templates.filter((t) => t.id !== id)
      const ids = d.rotation.templateIds
      const nextId = ids[d.rotation.next]
      d.rotation.templateIds = ids.filter((x) => x !== id)
      const ni = d.rotation.templateIds.indexOf(nextId)
      d.rotation.next = ni >= 0 ? ni : 0
    })
  },

  editTemplate(id: string, fn: (t: Template) => void) {
    update((d) => {
      const t = d.templates.find((x) => x.id === id)
      if (t) fn(t)
    })
  },

  setRotation(templateIds: string[], next: number) {
    update((d) => {
      d.rotation = { templateIds, next: templateIds.length ? Math.min(next, templateIds.length - 1) : 0 }
    })
  },

  toggleSound() {
    update((d) => {
      d.settings.sound = !d.settings.sound
    })
  },

  resetAll() {
    const fresh = reset()
    update((d) => Object.assign(d, fresh))
  },
}
