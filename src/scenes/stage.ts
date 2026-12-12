import type { Exercise } from '../data/exercises'
import { MUSCLE_LABEL, type MuscleId, type MuscleXp } from '../data/muscles'
import type { SetEntry } from '../data/types'
import { sfx } from '../pixel/audio'
import { INK, mix } from '../pixel/color'
import { drawText } from '../pixel/font'
import { BACK, FRONT, drawBody, type BodyView, type MuscleColor } from './body'
import { DRAW_WEIGHT, type Point } from './weights'

export const STAGE_W = 180
export const STAGE_H = 120
const FLOOR = 112
/** Weight scene occupies x < HUD_X; the muscle chart panel sits to the right. */
const HUD_X = 144
const WEIGHT_CX = 71
const BODIES: [BodyView, number, number][] = [
  [FRONT, 148, 5],
  [BACK, 148, 63],
]

export const MUSCLE_IDLE: [string, string] = ['#6f6480', '#544a63']
const PRIMARY: [string, string] = ['#e8553f', '#a8352a']
const SECONDARY: [string, string] = ['#e09a3c', '#a46a22']
const FLASH = '#fff3c4'

/**
 * Rep motion, in ms at full speed. Tune here.
 * con: lifting phase (smootherstep: slow breakaway, fast middle, soft lockout)
 * top: lockout hold with a small float
 * ecc: controlled lowering (sine ease)
 * bottom: settle on the floor before the next rep
 * Low-rep (heavy) sets slow the concentric down; long sets speed everything up so a set lasts <= maxSetMs.
 */
export const REP = {
  con: 420,
  top: 130,
  ecc: 560,
  bottom: 170,
  heavyBelowReps: 8,
  heavyMaxSlowdown: 0.5,
  maxSetMs: 6500,
  minSpeed: 0.45,
  topFloat: 0.05,
}

interface RepTiming {
  con: number
  top: number
  ecc: number
  bottom: number
  total: number
}

function repTiming(reps: number): RepTiming {
  const heavy = 1 + Math.min(REP.heavyMaxSlowdown, Math.max(0, (REP.heavyBelowReps - reps) / 10))
  const con = REP.con * heavy
  const raw = con + REP.top + REP.ecc + REP.bottom
  const speed = Math.max(REP.minSpeed, Math.min(1, REP.maxSetMs / (reps * raw)))
  const t = { con: con * speed, top: REP.top * speed, ecc: REP.ecc * speed, bottom: REP.bottom * speed }
  return { ...t, total: t.con + t.top + t.ecc + t.bottom }
}

const smootherstep = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

type Phase = 'con' | 'top' | 'ecc' | 'bottom'

function liftAt(tau: number, T: RepTiming): { lift: number; phase: Phase } {
  if (tau < T.con) return { lift: smootherstep(tau / T.con), phase: 'con' }
  tau -= T.con
  if (tau < T.top) return { lift: 1 + REP.topFloat * Math.sin((Math.PI * tau) / T.top), phase: 'top' }
  tau -= T.top
  if (tau < T.ecc) return { lift: 1 - easeInOutSine(tau / T.ecc), phase: 'ecc' }
  return { lift: 0, phase: 'bottom' }
}

interface Bubble {
  muscle: MuscleId
  xp: number
  from: Point
  ctrl: Point
  to: Point
  t0: number
  dur: number
  trail: Point[]
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  t0: number
  life: number
  color: string
}

interface RepAnim {
  ex: Exercise
  set: SetEntry
  start: number
  timing: RepTiming
  peaks: number
  lands: number
  gains: MuscleXp
  levelUps: { muscle: MuscleId; level: number }[]
}

/**
 * Imperative scene: React tells it what's idle on the bar and fires playSet();
 * it owns all animation state and draws every frame.
 */
export class Stage {
  private idle: { ex: Exercise; set: SetEntry } | null = null
  private anim: RepAnim | null = null
  private bubbles: Bubble[] = []
  private particles: Particle[] = []
  private flashes = new Map<MuscleId, number>()
  private banners: { text: string; t0: number; played?: boolean }[] = []
  private pendingLevelUps: RepAnim['levelUps'] = []
  private xpShown = 0
  private xpShownAt = -1e9
  private absorbCount = 0
  private emit: Point[] = [{ x: WEIGHT_CX, y: 60 }]
  private ground: number[] = []

  setIdle(ex: Exercise | null, set: SetEntry | null) {
    this.idle = ex && set ? { ex, set } : null
  }

  playSet(ex: Exercise, set: SetEntry, gains: MuscleXp, levelUps: RepAnim['levelUps']) {
    if (this.anim) this.pendingLevelUps.push(...this.anim.levelUps)
    const reps = Math.max(1, set.reps)
    this.anim = {
      ex,
      set: { ...set, reps },
      start: performance.now(),
      timing: repTiming(reps),
      peaks: 0,
      lands: 0,
      gains,
      levelUps,
    }
    this.xpShown = 0
    this.absorbCount = 0
  }

  get busy() {
    return !!this.anim || this.bubbles.length > 0
  }

  private spawnBubbles(now: number, a: RepAnim) {
    let i = 0
    for (const m of Object.keys(a.gains) as MuscleId[]) {
      const count = a.ex.primary.includes(m) ? 2 : 1
      const spots = BODIES.flatMap(([v, ox, oy]) => (v.pixels[m] ?? []).map(([x, y]) => ({ x: ox + x, y: oy + y })))
      if (!spots.length) continue
      for (let c = 0; c < count; c++) {
        const to = spots[Math.floor(Math.random() * spots.length)]
        const src = this.emit[(i + c) % this.emit.length]
        const from = { x: src.x + (Math.random() * 6 - 3), y: src.y }
        this.bubbles.push({
          muscle: m,
          xp: (a.gains[m] ?? 0) / (a.set.reps * count),
          from,
          ctrl: { x: (from.x + to.x) / 2 + (Math.random() * 20 - 10), y: Math.min(from.y, to.y) - 16 - Math.random() * 16 },
          to,
          t0: now + i * 45,
          dur: 650 + Math.random() * 250,
          trail: [],
        })
        i++
      }
    }
  }

  private spawnDust(now: number) {
    for (const gx of this.ground)
      for (let k = 0; k < 5; k++) {
        const dir = k % 2 ? 1 : -1
        this.particles.push({
          x: gx + dir * (2 + Math.random() * 4),
          y: FLOOR - 1,
          vx: dir * (0.01 + Math.random() * 0.025),
          vy: -(0.005 + Math.random() * 0.012),
          t0: now,
          life: 260 + Math.random() * 160,
          color: k < 2 ? '#8a7a6e' : '#6a5a50',
        })
      }
  }

  draw(ctx: CanvasRenderingContext2D, now: number) {
    drawBackdrop(ctx, HUD_X, STAGE_H, FLOOR)

    // --- rep progression
    const a = this.anim
    let lift = 0
    let repLabel = ''
    if (a) {
      const t = now - a.start
      const rep = Math.floor(t / a.timing.total)
      if (rep >= a.set.reps) {
        this.pendingLevelUps.push(...a.levelUps)
        this.anim = null
      } else {
        const r = liftAt(t - rep * a.timing.total, a.timing)
        lift = r.lift
        if (r.phase !== 'con' && a.peaks <= rep) {
          a.peaks = rep + 1
          sfx.rep()
          this.spawnBubbles(now, a)
        }
        if (r.phase === 'bottom' && a.lands <= rep) {
          a.lands = rep + 1
          sfx.land()
          this.spawnDust(now)
        }
        repLabel = `REP ${Math.max(1, a.peaks)}/${a.set.reps}`
      }
    }
    const subject = this.anim ?? this.idle
    if (subject) {
      const g = DRAW_WEIGHT[subject.ex.equipment](ctx, subject.set.weight, lift, FLOOR, WEIGHT_CX)
      this.emit = g.emit
      this.ground = g.ground
      drawText(ctx, `${subject.set.weight} LB`, 3, 3, '#f2e8d5', { shadow: INK })
      drawText(ctx, repLabel || `${subject.set.reps} REPS`, 3, 11, repLabel ? '#ffd23d' : '#9a8fb0', { shadow: INK })
    }

    // --- particles (dust, sparks)
    this.particles = this.particles.filter((p) => {
      const dt = now - p.t0
      if (dt > p.life) return false
      ctx.fillStyle = p.color
      ctx.fillRect(Math.round(p.x + p.vx * dt), Math.round(p.y + p.vy * dt), 1, 1)
      return true
    })

    // --- muscle chart panel
    ctx.fillStyle = '#1a1524'
    ctx.fillRect(HUD_X, 0, STAGE_W - HUD_X, STAGE_H)
    ctx.fillStyle = INK
    ctx.fillRect(HUD_X, 0, 1, STAGE_H)
    ctx.fillStyle = '#2c2538'
    ctx.fillRect(HUD_X + 1, 0, 1, STAGE_H)
    const target = subject ? { primary: new Set(subject.ex.primary), secondary: new Set(subject.ex.secondary) } : null
    const pulse = (Math.sin(now / 160) + 1) / 2
    const colorOf: MuscleColor = (m) => {
      let c: [string, string] = MUSCLE_IDLE
      if (target?.primary.has(m)) c = [mix(PRIMARY[0], '#ff8a6a', pulse * 0.4), PRIMARY[1]]
      else if (target?.secondary.has(m)) c = SECONDARY
      const f = this.flashes.get(m)
      if (f !== undefined) {
        const k = 1 - (now - f) / 220
        if (k > 0) return [mix(c[0], FLASH, k), mix(c[1], FLASH, k * 0.8)]
      }
      return c
    }
    for (const [v, ox, oy] of BODIES) drawBody(ctx, v, ox, oy, colorOf)

    // --- bubbles
    this.bubbles = this.bubbles.filter((b) => {
      const k = (now - b.t0) / b.dur
      if (k < 0) return true
      if (k >= 1) {
        this.flashes.set(b.muscle, now)
        this.xpShown += b.xp
        this.xpShownAt = now
        sfx.absorb(this.absorbCount++)
        for (let s = 0; s < 4; s++) {
          const ang = (Math.PI / 2) * s + Math.PI / 4
          this.particles.push({ x: b.to.x, y: b.to.y, vx: Math.cos(ang) * 0.09, vy: Math.sin(ang) * 0.09, t0: now, life: 220, color: '#fffbe0' })
        }
        return false
      }
      const e = easeInOut(k)
      const u = 1 - e
      const x = Math.round(u * u * b.from.x + 2 * u * e * b.ctrl.x + e * e * b.to.x)
      const y = Math.round(u * u * b.from.y + 2 * u * e * b.ctrl.y + e * e * b.to.y)
      b.trail.unshift({ x, y })
      b.trail.length = Math.min(b.trail.length, 4)
      ctx.fillStyle = '#c8a020'
      for (const p of b.trail.slice(2)) ctx.fillRect(p.x, p.y, 1, 1)
      ctx.fillStyle = INK
      ctx.fillRect(x - 1, y - 2, 3, 5)
      ctx.fillRect(x - 2, y - 1, 5, 3)
      ctx.fillStyle = '#ffd23d'
      ctx.fillRect(x - 1, y - 1, 3, 3)
      ctx.fillStyle = '#fffbe0'
      ctx.fillRect(x, y - 1, 1, 1)
      return true
    })

    // --- XP counter
    if (now - this.xpShownAt < 1600 && this.xpShown > 0) {
      const rise = this.busy ? 0 : Math.min(3, (now - this.xpShownAt) / 200)
      drawText(ctx, `+${Math.round(this.xpShown)} XP`, HUD_X - 4, 3 - rise, '#ffd23d', { align: 'right', shadow: INK })
    }

    // --- level-up banners, queued after the set's bubbles land
    if (!this.busy && this.pendingLevelUps.length) {
      for (const l of this.pendingLevelUps)
        this.banners.push({ text: `${MUSCLE_LABEL[l.muscle]} LV ${l.level}!`, t0: now + this.banners.length * 1400 })
      this.pendingLevelUps = []
    }
    this.banners = this.banners.filter((b) => {
      const dt = now - b.t0
      if (dt < 0) return true
      if (dt > 1400) return false
      if (!b.played) {
        b.played = true
        sfx.levelUp()
      }
      const blink = Math.floor(dt / 120) % 2 === 0
      const y = 46 + Math.round(Math.max(0, 1 - dt / 200) * -10)
      ctx.fillStyle = INK
      ctx.fillRect(0, y - 3, HUD_X, 11)
      ctx.fillStyle = blink ? '#ffd23d' : '#ff6b3d'
      ctx.fillRect(0, y - 2, HUD_X, 9)
      drawText(ctx, b.text.toUpperCase(), HUD_X / 2, y, INK, { align: 'center' })
      return true
    })
  }
}

/** Gym wall + floor shared by every scene. */
export function drawBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number, floor: number) {
  ctx.fillStyle = '#2a2236'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#251e30'
  for (let y = 6; y < floor; y += 8) {
    ctx.fillRect(0, y, w, 1)
    const off = (y / 8) % 2 ? 0 : 8
    for (let x = off; x < w; x += 16) ctx.fillRect(x, y - 7, 1, Math.min(7, floor - y + 7))
  }
  ctx.fillStyle = '#4f3f37'
  ctx.fillRect(0, floor, w, 1)
  ctx.fillStyle = '#3b2f2a'
  ctx.fillRect(0, floor + 1, w, h - floor - 1)
  ctx.fillStyle = '#33281f'
  for (let x = 4; x < w; x += 12) ctx.fillRect(x, floor + 4, 6, 1)
}
