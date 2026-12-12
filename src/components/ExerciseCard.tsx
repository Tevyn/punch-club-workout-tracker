import { EXERCISES, WEIGHT_STEP, getExercise, type Equipment } from '../data/exercises'
import { MUSCLE_LABEL } from '../data/muscles'
import type { ExerciseEntry } from '../data/types'
import { Stepper } from './Stepper'

interface Props {
  entry: ExerciseEntry
  /** Mutate a draft copy of the entry. */
  onEdit: (fn: (e: ExerciseEntry) => void) => void
  onRemove: () => void
}

/** Template editor card: an exercise, its target muscles and its sets. */
export function ExerciseCard({ entry, onEdit, onRemove }: Props) {
  const ex = getExercise(entry.exerciseId)
  const step = WEIGHT_STEP[ex.equipment]
  return (
    <div className="panel stack">
      <div className="row spread">
        <h3>{ex.name}</h3>
        <button className="ghost" onClick={onRemove} aria-label="remove exercise">
          ✕
        </button>
      </div>
      <div className="row wrap" style={{ gap: 6 }}>
        {ex.primary.map((m) => (
          <span key={m} className="tag primary">
            {MUSCLE_LABEL[m]}
          </span>
        ))}
        {ex.secondary.map((m) => (
          <span key={m} className="tag secondary">
            {MUSCLE_LABEL[m]}
          </span>
        ))}
      </div>
      <div className="set-row set-head">
        <span>#</span>
        <span>LB</span>
        <span>REPS</span>
        <span />
      </div>
      {entry.sets.map((s, i) => (
        <div key={i} className="set-row">
          <span className="muted">{i + 1}</span>
          <Stepper value={s.weight} step={step} onChange={(v) => onEdit((e) => void (e.sets[i].weight = v))} />
          <Stepper value={s.reps} step={1} min={1} onChange={(v) => onEdit((e) => void (e.sets[i].reps = Math.round(v)))} />
          <button className="icon ghost" onClick={() => onEdit((e) => void e.sets.splice(i, 1))} aria-label="remove set">
            −
          </button>
        </div>
      ))}
      <div className="row">
        <button onClick={() => onEdit((d) => void d.sets.push({ ...(d.sets[d.sets.length - 1] ?? { weight: 0, reps: 8 }) }))}>+ Set</button>
      </div>
    </div>
  )
}

const GROUPS: [Equipment, string][] = [
  ['barbell', 'Barbell'],
  ['dumbbell', 'Dumbbell'],
  ['kettlebell', 'Kettlebell'],
  ['cable', 'Cable / Machine'],
]

export function ExercisePicker({ onPick }: { onPick: (exerciseId: string) => void }) {
  return (
    <select
      value=""
      onChange={(e) => {
        if (e.target.value) onPick(e.target.value)
      }}
    >
      <option value="">+ Add exercise…</option>
      {GROUPS.map(([eq, label]) => (
        <optgroup key={eq} label={label}>
          {EXERCISES.filter((x) => x.equipment === eq).map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}
