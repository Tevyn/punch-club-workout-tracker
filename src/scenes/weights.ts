import type { Equipment } from '../data/exercises'
import { platesPerSide } from '../data/plates'
import { INK, shade } from '../pixel/color'
import { drawText, drawTextV, FONT_H, textWidth } from '../pixel/font'

/**
 * Weights drawn whole and side-on, centered on `cx`, resting on `floor`.
 * `lift` is 0 (rest) .. ~1 (top of rep).
 * Returns where XP bubbles spawn and where the weight touches the floor (for landing dust).
 */
export type Point = { x: number; y: number }
export interface WeightGeom {
  emit: Point[]
  ground: number[]
}

/** Vertical travel in art pixels at lift = 1. */
export const LIFT_PX: Record<Equipment, number> = { barbell: 34, dumbbell: 34, kettlebell: 34, cable: 16 }

const LABEL_LIGHT = '#f2e8d5'
const STEEL = '#c8c8d4'

const rect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) => {
  ctx.fillStyle = c
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}

/** A beveled block with an ink outline and clipped corners. */
function block(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  x = Math.round(x)
  y = Math.round(y)
  rect(ctx, x - 1, y, w + 2, h, INK)
  rect(ctx, x, y - 1, w, h + 2, INK)
  rect(ctx, x, y, w, h, c)
  rect(ctx, x, y, 1, h, shade(c, 0.35))
  if (w > 2) rect(ctx, x + w - 1, y, 1, h, shade(c, -0.35))
  rect(ctx, x, y, w, 1, shade(c, 0.2))
  rect(ctx, x, y + h - 1, w, 1, shade(c, -0.25))
}

const fmt = (n: number) => String(n)

/** Label on a face: horizontal if it fits, else rotated if it fits, else nothing. */
function faceLabel(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, h: number, color: string) {
  const tw = textWidth(text)
  if (tw + 2 <= w && FONT_H + 2 <= h) drawText(ctx, text, x + w / 2, y + h / 2 - 2, color, { align: 'center' })
  else if (FONT_H <= w - 2 && tw + 2 <= h) drawTextV(ctx, text, x + w / 2, y + h / 2, color)
}

// ---------------------------------------------------------------- barbell

const PLATE: Record<number, { h: number; c: string; text: string }> = {
  45: { h: 44, c: '#3d6bd6', text: LABEL_LIGHT },
  35: { h: 38, c: '#e0b13a', text: INK },
  25: { h: 32, c: '#4caf50', text: LABEL_LIGHT },
  10: { h: 24, c: '#e4e2ea', text: INK },
  5: { h: 18, c: '#d64545', text: LABEL_LIGHT },
  2.5: { h: 14, c: '#8a8a9a', text: LABEL_LIGHT },
}
/** Plate thickness: wide enough for a rotated 3x5 label plus bevels. Not to scale, on purpose. */
const PW = 7
const SLEEVE = 46
const HALF_SHAFT = 22

export function drawBarbell(ctx: CanvasRenderingContext2D, weight: number, lift: number, floor: number, cx: number): WeightGeom {
  const all = platesPerSide(weight).plates
  const fit = Math.floor((SLEEVE - 4) / (PW + 1))
  const plates = all.slice(0, fit)
  const maxH = plates.length ? PLATE[plates[0]].h : 0
  const y = Math.round(floor - Math.max(maxH / 2 + 1, 8) - lift * LIFT_PX.barbell)
  const end = HALF_SHAFT + 3 + SLEEVE

  // shaft with knurl
  rect(ctx, cx - HALF_SHAFT, y - 2, HALF_SHAFT * 2, 4, INK)
  rect(ctx, cx - HALF_SHAFT, y - 1, HALF_SHAFT * 2, 2, STEEL)
  for (let x = -HALF_SHAFT + 2; x < HALF_SHAFT - 1; x += 2) if (Math.abs(x) > 3) rect(ctx, cx + x, y - 1, 1, 1, shade(STEEL, -0.25))

  const emit: Point[] = []
  const ground: number[] = []
  for (const dir of [-1, 1]) {
    const inner = cx + dir * HALF_SHAFT
    // sleeve
    const sx = dir < 0 ? cx - end : inner + 3
    rect(ctx, sx, y - 3, SLEEVE + 1, 6, INK)
    rect(ctx, sx + (dir < 0 ? 1 : 0), y - 2, SLEEVE, 4, STEEL)
    rect(ctx, sx + (dir < 0 ? 1 : 0), y + 1, SLEEVE, 1, shade(STEEL, -0.3))
    // inner collar
    block(ctx, dir < 0 ? inner - 3 : inner, y - 6, 3, 12, '#9a9aaa')
    // plates, heaviest innermost
    let x = dir < 0 ? inner - 3 - 1 - PW : inner + 3 + 1
    for (const p of plates) {
      const P = PLATE[p]
      block(ctx, x, y - P.h / 2, PW, P.h, P.c)
      drawTextV(ctx, fmt(p), x + PW / 2, y, P.text)
      x += dir * (PW + 1)
    }
    if (plates.length) {
      block(ctx, dir < 0 ? x + PW - 2 : x, y - 4, 2, 8, '#6a6a7a')
      const span = plates.length * (PW + 1)
      const mid = dir < 0 ? inner - 4 - span / 2 : inner + 4 + span / 2
      emit.push({ x: mid, y: y - maxH / 2 })
      ground.push(dir < 0 ? inner - 4 - PW / 2 : inner + 4 + PW / 2)
    } else {
      emit.push({ x: cx + dir * (HALF_SHAFT + 10), y: y - 3 })
    }
  }
  return { emit, ground }
}

// ---------------------------------------------------------------- dumbbell

export function drawDumbbell(ctx: CanvasRenderingContext2D, weight: number, lift: number, floor: number, cx: number): WeightGeom {
  const h = Math.max(16, Math.min(50, Math.round(12 + Math.sqrt(weight) * 3.4)))
  const hw = Math.max(9, Math.min(30, Math.round(6 + weight / 5)))
  const y = Math.round(floor - h / 2 - 1 - lift * LIFT_PX.dumbbell)
  const half = 12
  // handle
  rect(ctx, cx - half, y - 2, half * 2, 5, INK)
  rect(ctx, cx - half, y - 1, half * 2, 3, STEEL)
  for (let x = -half + 1; x < half; x += 2) rect(ctx, cx + x, y, 1, 1, shade(STEEL, -0.25))
  const emit: Point[] = []
  const ground: number[] = []
  for (const dir of [-1, 1]) {
    const ring = dir < 0 ? cx - half - 2 : cx + half
    block(ctx, ring, y - h / 2 + 3, 2, h - 6, '#5a5a68')
    const hx = dir < 0 ? ring - 1 - hw : ring + 3
    block(ctx, hx, y - h / 2, hw, h, '#454552')
    faceLabel(ctx, fmt(weight), hx, y - h / 2, hw, h, LABEL_LIGHT)
    emit.push({ x: hx + hw / 2, y: y - h / 2 })
    ground.push(hx + hw / 2)
  }
  return { emit, ground }
}

// ---------------------------------------------------------------- kettlebell

const KB_IRON = '#3e3c4a'

export function drawKettlebell(ctx: CanvasRenderingContext2D, weight: number, lift: number, floor: number, cx: number): WeightGeom {
  const r = Math.max(10, Math.min(20, Math.round(8 + Math.sqrt(weight) * 1.25)))
  const bottom = Math.round(floor - lift * LIFT_PX.kettlebell)
  const by = bottom - r + 2
  // handle: elliptical ring above the body
  const hy = by - Math.round(r * 0.9)
  const rx = Math.round(r * 0.72)
  const ry = Math.round(r * 0.75)
  const ring = (ox: number, oy: number, inner: number, color: string) => {
    ctx.fillStyle = color
    for (let dy = -oy; dy <= oy; dy++)
      for (let dx = -ox; dx <= ox; dx++) {
        const outer = (dx * dx) / (ox * ox) + (dy * dy) / (oy * oy) <= 1
        const ix = ox - inner
        const iy = oy - inner
        const hole = (dx * dx) / (ix * ix) + (dy * dy) / (iy * iy) < 1
        if (outer && !hole) ctx.fillRect(cx + dx, hy + dy, 1, 1)
      }
  }
  ring(rx + 1, ry + 1, 5, INK)
  ring(rx, ry, 3, KB_IRON)
  ring(rx, ry, 1, shade(KB_IRON, 0.25))
  // body: disc with a flat base and a highlight
  const disc = (rad: number, color: (dx: number, dy: number) => string) => {
    for (let dy = -rad; dy <= rad; dy++)
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dy * dy > rad * rad + rad * 0.6) continue
        if (by + dy > bottom) continue
        ctx.fillStyle = color(dx, dy)
        ctx.fillRect(cx + dx, by + dy, 1, 1)
      }
  }
  disc(r + 1, () => INK)
  disc(r, (dx, dy) => (dx + dy < -r * 0.9 ? shade(KB_IRON, 0.3) : dx + dy > r * 0.8 ? shade(KB_IRON, -0.3) : KB_IRON))
  rect(ctx, cx - r + 3, bottom, (r - 3) * 2 + 1, 1, INK)
  const label = fmt(weight)
  drawText(ctx, label, cx, by - 1, LABEL_LIGHT, { align: 'center' })
  return { emit: [{ x: cx, y: hy - ry }], ground: [cx] }
}

// ---------------------------------------------------------------- cable stack

const STACK_N = 10
const PITCH = 8

export function drawCable(ctx: CanvasRenderingContext2D, weight: number, lift: number, floor: number, cx: number): WeightGeom {
  const inc = Math.max(10, Math.ceil(weight / STACK_N / 10) * 10)
  const k = Math.max(1, Math.min(STACK_N, Math.round(weight / inc)))
  const sw = 34
  const sx = cx - sw / 2
  const up = Math.round(lift * LIFT_PX.cable)
  const top = floor - STACK_N * PITCH + 1
  const hx = cx - 44
  const frame = '#4a4058'
  rect(ctx, hx - 4, 12, sx + sw - hx + 8, 2, frame)
  rect(ctx, sx - 2, 14, 1, floor - 14, '#7a7088')
  rect(ctx, sx + sw + 1, 14, 1, floor - 14, '#7a7088')
  // cable: handle side comes down while the stack goes up
  const handleY = 52 + up
  rect(ctx, hx, 16, 1, handleY - 16, '#1e1a24')
  rect(ctx, hx + 2, 11, cx - hx - 2, 1, '#1e1a24')
  rect(ctx, cx, 16, 1, top - up - 16, '#1e1a24')
  block(ctx, hx - 6, handleY, 13, 3, '#c8423a')
  for (const px of [hx, cx]) {
    rect(ctx, px - 2, 10, 5, 5, INK)
    rect(ctx, px - 1, 11, 3, 3, '#9a9aaa')
  }
  for (let i = 0; i < STACK_N; i++) {
    const selected = i < k
    const py = top + i * PITCH - (selected ? up : 0)
    const c = selected ? '#d4d0dc' : '#86808f'
    block(ctx, sx, py, sw, PITCH - 1, c)
    drawText(ctx, String((i + 1) * inc), sx + sw - 3, py + 1, selected ? '#2a2236' : '#4a4452', { align: 'right' })
    if (i === k - 1) block(ctx, sx + sw + 1, py + 2, 3, 2, '#e04040')
  }
  return { emit: [{ x: cx, y: top - up }], ground: [] }
}

export const DRAW_WEIGHT: Record<Equipment, typeof drawBarbell> = {
  barbell: drawBarbell,
  dumbbell: drawDumbbell,
  kettlebell: drawKettlebell,
  cable: drawCable,
}
