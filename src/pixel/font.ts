/** Tiny 3x5 bitmap font for in-canvas labels (plate numbers, rep counters). */

const G: Record<string, string[]> = {

  '0': ['###', '#.#', '#.#', '#.#', '###'],

  '1': ['.#.', '##.', '.#.', '.#.', '###'],

  '2': ['###', '..#', '###', '#..', '###'],

  '3': ['###', '..#', '.##', '..#', '###'],

  '4': ['#.#', '#.#', '###', '..#', '..#'],

  '5': ['###', '#..', '###', '..#', '###'],

  '6': ['###', '#..', '###', '#.#', '###'],

  '7': ['###', '..#', '..#', '.#.', '.#.'],

  '8': ['###', '#.#', '###', '#.#', '###'],

  '9': ['###', '#.#', '###', '..#', '###'],

  A: ['.#.', '#.#', '###', '#.#', '#.#'],

  B: ['##.', '#.#', '##.', '#.#', '##.'],

  C: ['.##', '#..', '#..', '#..', '.##'],

  D: ['##.', '#.#', '#.#', '#.#', '##.'],

  E: ['###', '#..', '##.', '#..', '###'],

  F: ['###', '#..', '##.', '#..', '#..'],

  G: ['.##', '#..', '#.#', '#.#', '.##'],

  H: ['#.#', '#.#', '###', '#.#', '#.#'],

  I: ['###', '.#.', '.#.', '.#.', '###'],

  J: ['..#', '..#', '..#', '#.#', '.#.'],

  K: ['#.#', '#.#', '##.', '#.#', '#.#'],

  L: ['#..', '#..', '#..', '#..', '###'],

  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],

  N: ['#..#', '##.#', '#.##', '#..#', '#..#'],

  O: ['.#.', '#.#', '#.#', '#.#', '.#.'],

  P: ['##.', '#.#', '##.', '#..', '#..'],

  Q: ['.#.', '#.#', '#.#', '##.', '.##'],

  R: ['##.', '#.#', '##.', '#.#', '#.#'],

  S: ['.##', '#..', '.#.', '..#', '##.'],

  T: ['###', '.#.', '.#.', '.#.', '.#.'],

  U: ['#.#', '#.#', '#.#', '#.#', '###'],

  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],

  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],

  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],

  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],

  Z: ['###', '..#', '.#.', '#..', '###'],

  x: ['...', '#.#', '.#.', '#.#', '...'],

  ' ': ['..', '..', '..', '..', '..'],

  '.': ['.', '.', '.', '.', '#'],

  '+': ['...', '.#.', '###', '.#.', '...'],

  '-': ['...', '...', '###', '...', '...'],

  '/': ['..#', '..#', '.#.', '#..', '#..'],

  '!': ['#', '#', '#', '.', '#'],

  ':': ['.', '#', '.', '#', '.'],

}



const glyph = (c: string) => G[c] ?? G[c.toUpperCase()] ?? G[' ']



export const FONT_H = 5



export function textWidth(text: string): number {

  let w = 0

  for (const c of text) w += glyph(c)[0].length + 1

  return Math.max(0, w - 1)

}



export interface TextOpts {

  align?: 'left' | 'center' | 'right'

  shadow?: string

}



export function drawText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, opts: TextOpts = {}) {

  const w = textWidth(text)

  let cx = Math.round(opts.align === 'center' ? x - w / 2 : opts.align === 'right' ? x - w : x)

  const cy = Math.round(y)

  for (const c of text) {

    const g = glyph(c)

    for (let gy = 0; gy < g.length; gy++)

      for (let gx = 0; gx < g[gy].length; gx++) {

        if (g[gy][gx] !== '#') continue

        if (opts.shadow) {

          ctx.fillStyle = opts.shadow

          ctx.fillRect(cx + gx, cy + gy + 1, 1, 1)

        }

        ctx.fillStyle = color

        ctx.fillRect(cx + gx, cy + gy, 1, 1)

      }

    cx += g[0].length + 1

  }

}



/** Text rotated 90 degrees clockwise (reads top to bottom, like a book spine), centered on (cx, cy). */
export function drawTextV(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, color: string) {
  const len = textWidth(text)
  const x0 = Math.round(cx - FONT_H / 2)
  const y0 = Math.round(cy - len / 2)
  ctx.fillStyle = color
  let tx = 0
  for (const c of text) {
    const g = glyph(c)
    for (let gy = 0; gy < g.length; gy++)
      for (let gx = 0; gx < g[gy].length; gx++) if (g[gy][gx] === '#') ctx.fillRect(x0 + FONT_H - 1 - gy, y0 + tx + gx, 1, 1)
    tx += g[0].length + 1
  }
}
