import { useEffect, useMemo, useState } from 'react'
import { ExercisePicker } from '../components/ExerciseCard'
import { Stepper } from '../components/Stepper'
import { WEIGHT_STEP, getExercise } from '../data/exercises'
import type { MuscleId } from '../data/muscles'
import type { ActiveSession, SetEntry } from '../data/types'
import { levelInfo, setXp, totalXp } from '../data/xp'
import { PixelCanvas } from '../pixel/PixelCanvas'
import { STAGE_H, STAGE_W, Stage } from '../scenes/stage'
import { actions, getState, newEntry, update } from '../store'

type Cursor = { ei: number; si: number }

/** Next unfinished set after `from` (same exercise first, then onward, wrapping). */
function nextUndone(a: ActiveSession, from?: Cursor | null): Cursor | null {
  const flat = a.exercises.flatMap((e, ei) => e.sets.map((s, si) => ({ ei, si, done: s.done })))
  const start = from ? flat.findIndex((c) => c.ei === from.ei && c.si === from.si) + 1 : 0
  for (let k = 0; k < flat.length; k++) {
    const c = flat[(start + k) % flat.length]
    if (!c.done) return { ei: c.ei, si: c.si }
  }
  return null
}

const setLabel = (s: SetEntry) => `${s.weight}×${s.reps}`

export function Workout({ active, templateName, onExit }: { active: ActiveSession; templateName: string; onExit: () => void }) {
  const stage = useMemo(() => new Stage(), [])
  const [picked, setPicked] = useState<Cursor | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [, tick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [])

  const cur = picked && active.exercises[picked.ei]?.sets[picked.si] ? picked : nextUndone(active)
  const entry = cur ? active.exercises[cur.ei] : null
  const set = cur && entry ? entry.sets[cur.si] : null
  const ex = entry ? getExercise(entry.exerciseId) : null
  const upNext = cur ? nextUndone(active, cur) : null
  const upNextEntry = upNext && active.exercises[upNext.ei]

  useEffect(() => {
    stage.setIdle(ex, set)
  })

  const edit = (fn: (a: ActiveSession) => void) => update((d) => void (d.active && fn(d.active)))

  /** Changing the current set carries over to later unfinished sets that still had the old value. */
  const changeCurrent = (field: 'weight' | 'reps', v: number) =>
    edit((a) => {
      if (!cur) return
      const sets = a.exercises[cur.ei].sets
      const old = sets[cur.si][field]
      sets[cur.si][field] = v
      for (let k = cur.si + 1; k < sets.length; k++) if (!sets[k].done && sets[k][field] === old) sets[k][field] = v
    })

  const lift = () => {
    if (!cur) return
    const before = totalXp(getState())
    const after = update((d) => void (d.active!.exercises[cur.ei].sets[cur.si].done = true))
    const s = after.active!.exercises[cur.ei].sets[cur.si]
    const exercise = getExercise(after.active!.exercises[cur.ei].exerciseId)
    const gains = setXp(exercise, s)
    const afterXp = totalXp(after)
    const levelUps = (Object.keys(gains) as MuscleId[])
      .map((m) => ({ muscle: m, level: levelInfo(afterXp[m]).level }))
      .filter((l) => l.level > levelInfo(before[l.muscle]).level)
    stage.playSet(exercise, s, gains, levelUps)
    setPicked(nextUndone(after.active!, cur))
  }

  const undo = () => cur && edit((a) => void (a.exercises[cur.ei].sets[cur.si].done = false))

  const jump = (c: Cursor) => {
    setPicked(c)
    setDrawerOpen(false)
  }

  const finish = () => {
    actions.finishSession()
    onExit()
  }

  const elapsed = Math.floor((Date.now() - active.startedAt) / 1000)

  return (
    <>
      <div className="stage-wrap">
        <PixelCanvas width={STAGE_W} height={STAGE_H} draw={(ctx, now) => stage.draw(ctx, now)} />
      </div>
      <main className="workout">
        <div className="row spread">
          <h1>{templateName}</h1>
          <div className="row">
            <span className="muted">
              {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
            </span>
            <button onClick={finish}>Finish</button>
          </div>
        </div>

        {cur && entry && set && ex ? (
          <div className="panel stack current">
            <div className="row spread">
              <h2>{ex.name}</h2>
              <span className="muted">
                SET {cur.si + 1}/{entry.sets.length}
              </span>
            </div>
            <div className="lift-row">
              <span className="muted">LB</span>
              <Stepper value={set.weight} step={WEIGHT_STEP[ex.equipment]} onChange={(v) => changeCurrent('weight', v)} />
            </div>
            <div className="lift-row">
              <span className="muted">REPS</span>
              <Stepper value={set.reps} step={1} min={1} onChange={(v) => changeCurrent('reps', Math.round(v))} />
            </div>
            {set.done ? (
              <button className="big" onClick={undo}>
                Undo set
              </button>
            ) : (
              <button className="good big" onClick={lift}>
                Lift!
              </button>
            )}
            <div className="row wrap set-chips">
              {entry.sets.map((s, si) => (
                <button
                  key={si}
                  className={`chip ${s.done ? 'done' : ''} ${si === cur.si ? 'current' : ''}`}
                  onClick={() => setPicked({ ei: cur.ei, si })}
                >
                  {s.done ? '✓ ' : ''}
                  {setLabel(s)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="panel stack current">
            <h2>All sets done</h2>
            <button className="primary big" onClick={finish}>
              Finish
            </button>
          </div>
        )}
      </main>

      <div className={`drawer ${drawerOpen ? 'open' : ''}`}>
        <button className="drawer-head" onClick={() => setDrawerOpen((o) => !o)}>
          <span className="muted">{drawerOpen ? '▼' : '▲'} UP NEXT</span>
          <span className="drawer-peek">
            {upNext && upNextEntry
              ? `${getExercise(upNextEntry.exerciseId).name} ${setLabel(upNextEntry.sets[upNext.si])}`
              : '—'}
          </span>
        </button>
        {drawerOpen && (
          <div className="drawer-body">
            {active.exercises.map((e, ei) => (
              <div key={`${e.exerciseId}-${ei}`} className={`drawer-ex ${cur?.ei === ei ? 'on' : ''}`}>
                <div className="row spread">
                  <button className="ghost drawer-name" onClick={() => jump({ ei, si: Math.max(0, e.sets.findIndex((s) => !s.done)) })}>
                    {getExercise(e.exerciseId).name}
                  </button>
                  <button
                    className="ghost"
                    onClick={() => {
                      edit((a) => void a.exercises.splice(ei, 1))
                      setPicked(null)
                    }}
                    aria-label="remove exercise"
                  >
                    ✕
                  </button>
                </div>
                <div className="row wrap set-chips">
                  {e.sets.map((s, si) => (
                    <button
                      key={si}
                      className={`chip ${s.done ? 'done' : ''} ${cur?.ei === ei && cur.si === si ? 'current' : ''}`}
                      onClick={() => jump({ ei, si })}
                    >
                      {s.done ? '✓ ' : ''}
                      {setLabel(s)}
                    </button>
                  ))}
                  <button
                    className="chip add"
                    onClick={() =>
                      edit((a) => {
                        const sets = a.exercises[ei].sets
                        const last = sets[sets.length - 1]
                        sets.push({ weight: last?.weight ?? 0, reps: last?.reps ?? 8, done: false })
                      })
                    }
                    aria-label="add set"
                  >
                    +
                  </button>
                  {e.sets.length > 0 && (
                    <button className="chip add" onClick={() => edit((a) => void a.exercises[ei].sets.pop())} aria-label="remove last set">
                      −
                    </button>
                  )}
                </div>
              </div>
            ))}
            <ExercisePicker
              onPick={(id) =>
                edit((a) => {
                  const n = newEntry(getState(), id)
                  a.exercises.push({ exerciseId: id, sets: n.sets.map((s) => ({ ...s, done: false })) })
                })
              }
            />
            <button
              className="danger"
              onClick={() => {
                if (window.confirm('Discard this workout?')) {
                  actions.discardSession()
                  onExit()
                }
              }}
            >
              Discard workout
            </button>
          </div>
        )}
      </div>
    </>
  )
}
