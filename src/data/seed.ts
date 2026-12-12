import type { AppState, ExerciseEntry, Template } from './types'

const sets = (n: number, weight: number, reps: number) => Array.from({ length: n }, () => ({ weight, reps }))
const e = (exerciseId: string, n: number, weight: number, reps: number): ExerciseEntry => ({
  exerciseId,
  sets: sets(n, weight, reps),
})

export const SEED_TEMPLATES: Template[] = [
  {
    id: 'seed-push',
    name: 'Push',
    exercises: [
      e('bench', 3, 135, 8),
      e('db-ohp', 3, 40, 10),
      e('lat-raise', 3, 15, 12),
      e('pushdown', 3, 50, 12),
    ],
  },
  {
    id: 'seed-pull',
    name: 'Pull',
    exercises: [
      e('deadlift', 3, 225, 5),
      e('pulldown', 3, 120, 10),
      e('db-row', 3, 50, 10),
      e('db-curl', 3, 25, 12),
    ],
  },
  {
    id: 'seed-legs',
    name: 'Legs',
    exercises: [
      e('squat', 3, 185, 6),
      e('rdl', 3, 155, 8),
      e('leg-ext', 3, 90, 12),
      e('calf-raise', 3, 100, 15),
    ],
  },
  {
    id: 'seed-upper',
    name: 'Upper',
    exercises: [e('incline-bench', 3, 115, 8), e('cable-row', 3, 100, 10), e('face-pull', 3, 40, 15), e('hammer-curl', 3, 25, 10)],
  },
  {
    id: 'seed-lower',
    name: 'Lower',
    exercises: [e('hip-thrust', 3, 185, 10), e('goblet-squat', 3, 50, 12), e('leg-curl', 3, 70, 12), e('cable-crunch', 3, 60, 15)],
  },
]

export function seedState(): AppState {
  return {
    version: 1,
    templates: structuredClone(SEED_TEMPLATES),
    rotation: { templateIds: ['seed-push', 'seed-pull', 'seed-legs'], next: 0 },
    active: null,
    history: [],
    settings: { unit: 'lb', sound: true },
  }
}
