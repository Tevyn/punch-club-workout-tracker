import { INK } from '../pixel/color'
import { buildSprite, drawSprite, mirrorHalf, type Sprite } from '../pixel/sprite'

const AVATAR_HALF = [
  '........3333',
  '......336333',
  '.....3333633',
  '....33333333',
  '....33311111',
  '....33111111',
  '.....1115111',
  '.....1115111',
  '.....1111111',
  '.....2111111',
  '......211111',
  '.......22211',
  '........2111',
  '....11117111',
  '..1111117777',
  '.11111177777',
  '.11121177777',
  '.1112.177777',
  '.1112.877777',
  '.1112.877777',
  '.1112.877777',
  '.1112.877777',
  '.111..877777',
  '.111..877777',
  '.111..444444',
  '..1...444444',
  '......444444',
  '......449444',
  '......44444.',
  '.......1111.',
  '.......1111.',
  '.......1121.',
  '.......1111.',
  '......rrrrr.',
  '......wwwww.',
]

const PALETTE = {
  '1': '#e6a77f',
  '2': '#b9785a',
  '3': '#2b1d14',
  '6': '#4d3424',
  '5': INK,
  '7': '#ece6da',
  '8': '#b9b0a2',
  '4': '#3a5bb8',
  '9': '#28418a',
  r: '#c8423a',
  w: '#f0f0f0',
}

let base: Sprite | null = null
const sprite = () => (base ??= buildSprite({ rows: mirrorHalf(AVATAR_HALF), palette: PALETTE, outline: INK }))

export const AVATAR_SIZE = { w: AVATAR_HALF[0].length * 2 + 2, h: AVATAR_HALF.length + 2 }

/** Idle: 1px breathing bob and an occasional blink. Hats/skins = extra sprite layers here. */
export function drawAvatar(ctx: CanvasRenderingContext2D, x: number, y: number, now: number) {
  const s = sprite()
  const bob = Math.floor(now / 600) % 2
  drawSprite(ctx, s, x, y + bob)
  if (now % 3200 < 140) {
    ctx.fillStyle = PALETTE['1']
    ctx.fillRect(x + 1 + 8, y + bob + 1 + 6, 1, 2)
    ctx.fillRect(x + 1 + 15, y + bob + 1 + 6, 1, 2)
  }
}
