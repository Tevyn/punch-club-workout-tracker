import type { MuscleId } from './muscles'

/** Equipment decides which weight animation is drawn. Machines with a pin stack use 'cable'. */
export type Equipment = 'barbell' | 'dumbbell' | 'kettlebell' | 'cable'

export interface Exercise {
  id: string
  name: string
  equipment: Equipment
  primary: MuscleId[]
  secondary: MuscleId[]
}

const ex = (
  id: string,
  name: string,
  equipment: Equipment,
  primary: MuscleId[],
  secondary: MuscleId[] = [],
): Exercise => ({ id, name, equipment, primary, secondary })

export const EXERCISES: Exercise[] = [
  // Barbell
  ex('bench', 'Bench Press', 'barbell', ['chest'], ['shoulders', 'triceps']),
  ex('incline-bench', 'Incline Bench', 'barbell', ['chest', 'shoulders'], ['triceps']),
  ex('ohp', 'Overhead Press', 'barbell', ['shoulders'], ['triceps', 'traps']),
  ex('squat', 'Back Squat', 'barbell', ['quads', 'glutes'], ['hamstrings', 'lowerBack', 'abs']),
  ex('deadlift', 'Deadlift', 'barbell', ['hamstrings', 'glutes', 'lowerBack'], ['traps', 'forearms', 'lats', 'quads']),
  ex('rdl', 'Romanian Deadlift', 'barbell', ['hamstrings', 'glutes'], ['lowerBack', 'forearms']),
  ex('bb-row', 'Barbell Row', 'barbell', ['upperBack', 'lats'], ['rearDelts', 'biceps', 'lowerBack']),
  ex('bb-curl', 'Barbell Curl', 'barbell', ['biceps'], ['forearms']),
  ex('hip-thrust', 'Hip Thrust', 'barbell', ['glutes'], ['hamstrings']),
  // Dumbbell
  ex('db-bench', 'DB Bench Press', 'dumbbell', ['chest'], ['shoulders', 'triceps']),
  ex('db-incline', 'DB Incline Press', 'dumbbell', ['chest', 'shoulders'], ['triceps']),
  ex('db-ohp', 'DB Shoulder Press', 'dumbbell', ['shoulders'], ['triceps']),
  ex('lat-raise', 'Lateral Raise', 'dumbbell', ['shoulders'], ['traps']),
  ex('rear-fly', 'Rear Delt Fly', 'dumbbell', ['rearDelts'], ['upperBack']),
  ex('db-curl', 'DB Curl', 'dumbbell', ['biceps'], ['forearms']),
  ex('hammer-curl', 'Hammer Curl', 'dumbbell', ['forearms', 'biceps']),
  ex('db-row', 'DB Row', 'dumbbell', ['lats', 'upperBack'], ['biceps', 'rearDelts']),
  ex('goblet-squat', 'Goblet Squat', 'dumbbell', ['quads', 'glutes'], ['abs']),
  ex('db-lunge', 'DB Lunge', 'dumbbell', ['quads', 'glutes'], ['hamstrings']),
  ex('db-shrug', 'DB Shrug', 'dumbbell', ['traps'], ['forearms']),
  ex('db-oh-ext', 'DB Overhead Extension', 'dumbbell', ['triceps']),
  // Kettlebell
  ex('kb-swing', 'KB Swing', 'kettlebell', ['glutes', 'hamstrings'], ['lowerBack', 'forearms', 'shoulders']),
  ex('kb-goblet', 'KB Goblet Squat', 'kettlebell', ['quads', 'glutes'], ['abs']),
  ex('kb-press', 'KB Press', 'kettlebell', ['shoulders'], ['triceps']),
  ex('kb-clean', 'KB Clean', 'kettlebell', ['glutes', 'hamstrings'], ['traps', 'forearms']),
  ex('kb-snatch', 'KB Snatch', 'kettlebell', ['shoulders', 'glutes', 'hamstrings'], ['traps', 'forearms']),
  ex('kb-row', 'KB Row', 'kettlebell', ['lats', 'upperBack'], ['biceps']),
  ex('kb-tgu', 'Turkish Get-Up', 'kettlebell', ['shoulders', 'abs'], ['obliques', 'glutes']),
  // Cable / stack machines
  ex('pulldown', 'Lat Pulldown', 'cable', ['lats'], ['biceps', 'upperBack']),
  ex('cable-row', 'Seated Cable Row', 'cable', ['upperBack', 'lats'], ['biceps', 'rearDelts']),
  ex('pushdown', 'Tricep Pushdown', 'cable', ['triceps']),
  ex('cable-fly', 'Cable Fly', 'cable', ['chest'], ['shoulders']),
  ex('face-pull', 'Face Pull', 'cable', ['rearDelts', 'upperBack'], ['traps']),
  ex('cable-curl', 'Cable Curl', 'cable', ['biceps'], ['forearms']),
  ex('cable-crunch', 'Cable Crunch', 'cable', ['abs'], ['obliques']),
  ex('woodchop', 'Cable Woodchop', 'cable', ['obliques'], ['abs']),
  ex('leg-ext', 'Leg Extension', 'cable', ['quads']),
  ex('leg-curl', 'Leg Curl', 'cable', ['hamstrings']),
  ex('calf-raise', 'Calf Raise', 'cable', ['calves']),
]

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]))

export function getExercise(id: string): Exercise {
  const e = BY_ID.get(id)
  if (!e) throw new Error(`Unknown exercise ${id}`)
  return e
}

/** Weight stepper increment per equipment (lb). */
export const WEIGHT_STEP: Record<Equipment, number> = { barbell: 5, dumbbell: 5, kettlebell: 5, cable: 10 }

/** Starting set when an exercise is added with no history. */
export const DEFAULT_SET: Record<Equipment, { weight: number; reps: number }> = {
  barbell: { weight: 45, reps: 8 },
  dumbbell: { weight: 20, reps: 10 },
  kettlebell: { weight: 35, reps: 10 },
  cable: { weight: 50, reps: 12 },
}
