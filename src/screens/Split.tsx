import type { AppState } from '../data/types'
import { actions } from '../store'

export function Split({ state }: { state: AppState }) {
  const { templateIds: ids, next } = state.rotation
  const name = (id: string) => state.templates.find((t) => t.id === id)?.name ?? '?'
  const set = (newIds: string[], newNext = next) => actions.setRotation(newIds, newNext)
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= ids.length) return
    const copy = [...ids]
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
    set(copy, next === i ? j : next === j ? i : next)
  }
  return (
    <main>
      <h1>Split</h1>
      <div className="stack">
        {ids.map((id, i) => (
          <div key={i} className={`panel row card ${i === next ? 'focused' : ''}`} onClick={() => set(ids, i)}>
            <span className="muted">{i + 1}</span>
            <h3 className="grow">{name(id)}</h3>
            {i === next && <span className="chip next">NEXT</span>}
            <button className="icon" onClick={(e) => (e.stopPropagation(), move(i, -1))} aria-label="move up">
              ▲
            </button>
            <button className="icon" onClick={(e) => (e.stopPropagation(), move(i, 1))} aria-label="move down">
              ▼
            </button>
            <button
              className="icon ghost"
              onClick={(e) => {
                e.stopPropagation()
                set(
                  ids.filter((_, k) => k !== i),
                  i < next ? next - 1 : next,
                )
              }}
              aria-label="remove"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <select value="" onChange={(e) => e.target.value && set([...ids, e.target.value])}>
        <option value="">+ Add to split…</option>
        {state.templates.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </main>
  )
}
