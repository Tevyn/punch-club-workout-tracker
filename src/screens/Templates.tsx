import { ExerciseCard, ExercisePicker } from '../components/ExerciseCard'
import { getExercise } from '../data/exercises'
import type { AppState } from '../data/types'
import { actions, getState, newEntry } from '../store'

export function TemplateList({ state, onOpen }: { state: AppState; onOpen: (id: string) => void }) {
  return (
    <main>
      <h1>Templates</h1>
      {state.templates.map((t) => (
        <div key={t.id} className="panel card stack" onClick={() => onOpen(t.id)}>
          <div className="row spread">
            <h2>{t.name}</h2>
            {state.rotation.templateIds.includes(t.id) && <span className="chip">IN SPLIT</span>}
          </div>
          <span className="muted" style={{ fontSize: 12 }}>
            {t.exercises.map((e) => getExercise(e.exerciseId).name).join(' · ') || 'Empty'}
          </span>
        </div>
      ))}
      <button className="primary" onClick={() => onOpen(actions.createTemplate())}>
        + New template
      </button>
    </main>
  )
}

export function TemplateEditor({ state, id, onBack }: { state: AppState; id: string; onBack: () => void }) {
  const t = state.templates.find((x) => x.id === id)
  if (!t) return null
  const edit = actions.editTemplate.bind(null, id)
  return (
    <main>
      <div className="row">
        <button onClick={onBack}>‹ Back</button>
        <input className="grow" value={t.name} onChange={(e) => edit((d) => void (d.name = e.target.value))} style={{ fontSize: 16 }} />
      </div>
      {t.exercises.map((e, i) => (
        <ExerciseCard
          key={`${e.exerciseId}-${i}`}
          entry={e}
          onEdit={(fn) => edit((d) => fn(d.exercises[i]))}
          onRemove={() => edit((d) => void d.exercises.splice(i, 1))}
        />
      ))}
      <ExercisePicker onPick={(exId) => edit((d) => void d.exercises.push(newEntry(getState(), exId)))} />
      <button
        className="danger"
        onClick={() => {
          if (window.confirm(`Delete "${t.name}"?`)) {
            actions.deleteTemplate(id)
            onBack()
          }
        }}
      >
        Delete template
      </button>
    </main>
  )
}
