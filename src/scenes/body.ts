import type { MuscleId } from '../data/muscles'
import { INK } from '../pixel/color'
import { mirrorHalf } from '../pixel/sprite'

/**
 * Abstract musculature model (anatomy-chart style, not a character).
 * Left halves are hand-authored and mirrored.
 * Uppercase letter = muscle, lowercase = same muscle shaded, '1' = neutral silhouette.
 */
const MUSCLE_CHAR: Record<string, MuscleId> = {
  C: 'chest',
  D: 'shoulders',
  R: 'rearDelts',
  T: 'traps',
  B: 'biceps',
  X: 'triceps',
  F: 'forearms',
  A: 'abs',
  O: 'obliques',
  L: 'lats',
  U: 'upperBack',
  W: 'lowerBack',
  G: 'glutes',
  Q: 'quads',
  H: 'hamstrings',
  V: 'calves',
}

const NON_MUSCLE: Record<string, string> = {
  '1': '#3e3649', // neutral silhouette (head, hands, hips, joints)
}

const FRONT_HALF = [
  '..........1111',
  '........111111',
  '........111111',
  '........111111',
  '........111111',
  '........111111',
  '.........11111',
  '..........1111',
  '...........111',
  '.......TTTT111',
  '.....TTTTTTTT1',
  '...DDDDCCCCCCC',
  '..DDDDDCCCCCCC',
  '.DDDDDdCCCCCCC',
  '.DDDDdCCCCCCCC',
  '.DDDD.CCCCCCCC',
  '.BBB..cccccccc',
  '.BBB..OOOOAAAa',
  '.BBB..OOOOAAAa',
  '.BBB..OOOOaaaa',
  '.BBB..OOOOAAAa',
  '.BbB..OOOOAAAa',
  '.FFF..OOOOaaaa',
  '.FFF..OOOOAAAa',
  '.FFF..OOOOAAAa',
  'FFFF...OOOaaaa',
  'FFF....OOOAAAa',
  'FFF....OOOAAAa',
  '111...11111111',
  '111...11111111',
  '.1....11111111',
  '......11111111',
  '......QQQQQQQ.',
  '......QQQQQQQ.',
  '......QQQQQQQ.',
  '......QQQQQqQ.',
  '......QQQQqQQ.',
  '......QQQqQQQ.',
  '.......QQQQQQ.',
  '.......QQQQQQ.',
  '.......QQQQQ..',
  '.......QQQQQ..',
  '.......QQQQQ..',
  '........1111..',
  '.......VVVVV..',
  '.......VVVVV..',
  '.......VVVVV..',
  '.......VVVV...',
  '........VVV...',
  '........VVV...',
  '........VVV...',
  '........111...',
  '.......1111...',
]

const BACK_HALF = [
  '..........1111',
  '........111111',
  '........111111',
  '........111111',
  '........111111',
  '........111111',
  '.........11111',
  '..........1111',
  '...........TTT',
  '.......TTTTTTT',
  '.....TTTTTTTTT',
  '...RRRRTTTTTTT',
  '..RRRRRUUTTTTT',
  '.RRRRRUUUUTTTT',
  '.RRRRLUUUUUTTt',
  '.RRR.LLUUUUUTt',
  '.XXX.LLLUUUUUt',
  '.XXX.LLLLUUUUt',
  '.XXX.LLLLLLUUt',
  '.XXX.LLLLLLLWw',
  '.XXX.LLLLLLLWw',
  '.XxX..LLLLLLWw',
  '.FFF..LLLLLWWw',
  '.FFF..LLLLLWWw',
  '.FFF..LLLLWWWw',
  'FFFF...LLLWWWw',
  'FFF....OOOWWWw',
  'FFF....OOOWWWw',
  '111...GGGGGGGg',
  '111...GGGGGGGg',
  '.1....GGGGGGGg',
  '......gGGGGGGg',
  '......HHHHHHH.',
  '......HHHhHHH.',
  '......HHHhHHH.',
  '......HHHhHHH.',
  '......HHHhHHH.',
  '......HHHhHHH.',
  '.......HHhHHH.',
  '.......HHhHHH.',
  '.......HHhHH..',
  '.......HHHHH..',
  '.......HHHHH..',
  '........1111..',
  '.......VVVVV..',
  '.......VVvVV..',
  '.......VVvVV..',
  '.......VVVV...',
  '........VVV...',
  '........VVV...',
  '........VVV...',
  '........111...',
  '.......1111...',
]

type Cell = { muscle: MuscleId; dark: boolean } | { color: string } | null

export interface BodyView {
  w: number
  h: number
  cells: Cell[][]
  outline: [number, number][]
  /** Pixel coords per muscle, for aiming XP bubbles. */
  pixels: Partial<Record<MuscleId, [number, number][]>>
}

function buildView(half: string[]): BodyView {
  const rows = mirrorHalf(half)
  const h = rows.length
  const w = rows[0].length
  const raw = (x: number, y: number) => rows[y]?.[x] ?? '.'
  const muscleAt = (x: number, y: number) => MUSCLE_CHAR[raw(x, y).toUpperCase()]
  const opaque = (x: number, y: number) => raw(x, y) !== '.'
  const cells: Cell[][] = []
  const pixels: BodyView['pixels'] = {}
  for (let y = 0; y < h; y++) {
    cells.push([])
    for (let x = 0; x < w; x++) {
      const c = raw(x, y)
      const m = MUSCLE_CHAR[c.toUpperCase()]
      if (m) {
        // Separation line: darken where the muscle meets something else below or toward the midline.
        const nx = x < w / 2 ? x + 1 : x - 1
        const sep = (opaque(x, y + 1) && muscleAt(x, y + 1) !== m) || (opaque(nx, y) && muscleAt(nx, y) !== m)
        cells[y].push({ muscle: m, dark: c !== c.toUpperCase() || sep })
        ;(pixels[m] ??= []).push([x, y])
      } else if (c !== '.') {
        cells[y].push({ color: NON_MUSCLE[c] ?? '#ff00ff' })
      } else cells[y].push(null)
    }
  }
  const outline: [number, number][] = []
  for (let y = -1; y <= h; y++)
    for (let x = -1; x <= w; x++)
      if (!opaque(x, y) && (opaque(x - 1, y) || opaque(x + 1, y) || opaque(x, y - 1) || opaque(x, y + 1)))
        outline.push([x, y])
  return { w, h, cells, outline, pixels }
}

export const FRONT = buildView(FRONT_HALF)
export const BACK = buildView(BACK_HALF)

export type MuscleColor = (m: MuscleId) => [base: string, dark: string]

/** (ox, oy) is the top-left of the art; the outline extends 1px outside it. */
export function drawBody(ctx: CanvasRenderingContext2D, view: BodyView, ox: number, oy: number, colorOf: MuscleColor) {
  ctx.fillStyle = INK
  for (const [x, y] of view.outline) ctx.fillRect(ox + x, oy + y, 1, 1)
  for (let y = 0; y < view.h; y++)
    for (let x = 0; x < view.w; x++) {
      const c = view.cells[y][x]
      if (!c) continue
      ctx.fillStyle = 'color' in c ? c.color : colorOf(c.muscle)[c.dark ? 1 : 0]
      ctx.fillRect(ox + x, oy + y, 1, 1)
    }
}
