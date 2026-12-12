import { useEffect, useState } from 'react'

interface Props {
  value: number
  step: number
  min?: number
  onChange: (v: number) => void
}

/** − [value] + with a typeable center; commits on blur/enter. */
export function Stepper({ value, step, min = 0, onChange }: Props) {
  const [text, setText] = useState(String(value))
  useEffect(() => {
    setText(String(value))
  }, [value])
  const commit = (raw: string) => {
    const n = parseFloat(raw)
    if (Number.isFinite(n)) onChange(Math.max(min, n))
    else setText(String(value))
  }
  return (
    <div className="stepper" onClick={(e) => e.stopPropagation()}>
      <button type="button" onClick={() => onChange(Math.max(min, value - step))} aria-label="decrease">
        −
      </button>
      <input
        type="number"
        inputMode="decimal"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        onFocus={(e) => e.target.select()}
      />
      <button type="button" onClick={() => onChange(value + step)} aria-label="increase">
        +
      </button>
    </div>
  )
}
