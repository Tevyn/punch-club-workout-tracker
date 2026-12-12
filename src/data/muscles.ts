export const MUSCLES = [
  'chest',
  'shoulders',
  'rearDelts',
  'traps',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'obliques',
  'lats',
  'upperBack',
  'lowerBack',
  'glutes',
  'quads',
  'hamstrings',
  'calves',
] as const

export type MuscleId = (typeof MUSCLES)[number]

export type MuscleMap<T> = Record<MuscleId, T>
export type MuscleXp = Partial<MuscleMap<number>>

export const MUSCLE_LABEL: MuscleMap<string> = {
  chest: 'Chest',
  shoulders: 'Shoulders',
  rearDelts: 'Rear Delts',
  traps: 'Traps',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  abs: 'Abs',
  obliques: 'Obliques',
  lats: 'Lats',
  upperBack: 'Upper Back',
  lowerBack: 'Lower Back',
  glutes: 'Glutes',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  calves: 'Calves',
}

export function emptyMuscleMap<T>(v: T): MuscleMap<T> {
  return Object.fromEntries(MUSCLES.map((m) => [m, v])) as MuscleMap<T>
}
