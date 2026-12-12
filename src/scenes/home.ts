import { MUSCLES, type MuscleId, type MuscleMap } from '../data/muscles'
import { levelInfo } from '../data/xp'
import { mix, shade } from '../pixel/color'
import { AVATAR_SIZE, drawAvatar } from './avatar'
import { BACK, FRONT, drawBody } from './body'
import { MUSCLE_IDLE, drawBackdrop } from './stage'

export const HOME_W = 180
export const HOME_H = 76
const FLOOR = 70

const COLD = MUSCLE_IDLE[0]
const HOT = '#ff5a3c'
/** Levels at which a muscle reaches full heat. */
const HEAT_MAX = 10

/** Avatar idling next to a front/back heatmap of muscle levels. */
export function drawHome(ctx: CanvasRenderingContext2D, now: number, xp: MuscleMap<number>) {
  drawBackdrop(ctx, HOME_W, HOME_H, FLOOR)
  drawAvatar(ctx, 30, FLOOR - AVATAR_SIZE.h + 1, now)
  const heat = Object.fromEntries(
    MUSCLES.map((m) => {
      const t = Math.sqrt(Math.min(1, (levelInfo(xp[m]).level - 1) / (HEAT_MAX - 1)))
      const base = mix(COLD, HOT, t)
      return [m, [base, shade(base, -0.3)]]
    }),
  ) as Record<MuscleId, [string, string]>
  drawBody(ctx, FRONT, 104, 10, (m) => heat[m])
  drawBody(ctx, BACK, 138, 10, (m) => heat[m])
}
