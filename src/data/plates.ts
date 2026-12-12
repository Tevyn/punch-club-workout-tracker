export const BAR_LB = 45
export const PLATES_LB = [45, 35, 25, 10, 5, 2.5] as const

/** Greedy plate loading for one side of the bar. */
export function platesPerSide(total: number, bar = BAR_LB): { plates: number[]; remainder: number } {
  let side = Math.max(0, (total - bar) / 2)
  const plates: number[] = []
  for (const p of PLATES_LB) {
    while (side >= p - 1e-9) {
      plates.push(p)
      side -= p
    }
  }
  return { plates, remainder: Math.round(side * 2 * 100) / 100 }
}
