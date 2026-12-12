import { useState } from 'react'
import { getExercise } from '../data/exercises'
import { MUSCLES, MUSCLE_LABEL } from '../data/muscles'
import type { AppState } from '../data/types'
import { levelInfo, totalLevel, totalXp } from '../data/xp'
import { PixelCanvas } from '../pixel/PixelCanvas'
import { HOME_H, HOME_W, drawHome } from '../scenes/home'
import { actions, nextTemplateId } from '../store'

export function Home({ state, onStart }: { state: AppState; onStart: () => void }) {
  const xp = totalXp(state)
  const nextId = nextTemplateId(state)
  const [pick, setPick] = useState<string | null>(null)
  const chosenId = pick ?? nextId ?? state.templates[0]?.id ?? null
  const chosen = state.templates.find((t) => t.id === chosenId)
  const activeName = state.active && state.templates.find((t) => t.id === state.active!.templateId)?.name

  return (
    <>
      <div className="stage-wrap">
        <PixelCanvas width={HOME_W} height={HOME_H} draw={(ctx, now) => drawHome(ctx, now, xp)} />
      </div>
      <main>
        <div className="row spread">
          <h1>Iron Club</h1>
          <span className="xp">TOTAL LV {totalLevel(xp)}</span>
        </div>

        {state.active ? (
          <div className="panel stack">
            <span className="muted">IN PROGRESS</span>
            <h2>{activeName ?? 'Workout'}</h2>
            <button className="primary big" onClick={onStart}>
              Resume
            </button>
          </div>
        ) : chosen ? (
          <div className="panel stack">
            <div className="row spread">
              <span className="muted">{chosenId === nextId ? 'NEXT UP' : 'OFF-ROTATION'}</span>
              <select value={chosenId ?? ''} onChange={(e) => setPick(e.target.value)}>
                {state.templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <h2>{chosen.name}</h2>
            <div className="stack" style={{ gap: 4 }}>
              {chosen.exercises.map((e, i) => (
                <div key={i} className="row spread muted" style={{ fontSize: 12 }}>
                  <span>{getExercise(e.exerciseId).name}</span>
                  <span>
                    {e.sets.length}×{e.sets[0]?.reps} @ {e.sets[0]?.weight}
                  </span>
                </div>
              ))}
            </div>
            <button
              className="primary big"
              disabled={!chosen.exercises.length}
              onClick={() => {
                actions.startSession(chosen.id)
                onStart()
              }}
            >
              Start
            </button>
          </div>
        ) : (
          <div className="panel muted">No templates</div>
        )}

        {state.rotation.templateIds.length > 0 && (
          <div className="row wrap" style={{ gap: 8 }}>
            {state.rotation.templateIds.map((id, i) => (
              <span key={i} className={`chip ${i === state.rotation.next ? 'next' : ''}`}>
                {state.templates.find((t) => t.id === id)?.name}
              </span>
            ))}
          </div>
        )}

        <div className="panel stack">
          <h2>Muscles</h2>
          {MUSCLES.map((m) => {
            const l = levelInfo(xp[m])
            return (
              <div key={m} className="muscle-row">
                <span>{MUSCLE_LABEL[m]}</span>
                <span className="xp">LV {l.level}</span>
                <div className="bar">
                  <i style={{ width: `${Math.round(l.progress * 100)}%` }} />
                </div>
              </div>
            )
          })}
        </div>

        <div className="row">
          <button onClick={actions.toggleSound}>Sound: {state.settings.sound ? 'On' : 'Off'}</button>
          <button
            className="ghost"
            onClick={() => window.confirm('Erase all data and restore the starter templates?') && actions.resetAll()}
          >
            Reset data
          </button>
        </div>
      </main>
    </>
  )
}
