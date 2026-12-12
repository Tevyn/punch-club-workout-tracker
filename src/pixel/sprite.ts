/**
 * Sprites are authored as rows of characters; each char maps to a palette color
 * ('.' is transparent). Rendered once to an offscreen canvas and cached.
 * Layering (hats/skins later) = draw several sprites at the same origin.
 */
export type Palette = Record<string, string>

export interface SpriteDef {
  rows: string[]
  palette: Palette
  /** Auto 1px outline around opaque pixels, drawn outside the art. */
  outline?: string
}

export interface Sprite {
  canvas: HTMLCanvasElement
  w: number
  h: number
}

/** Author only the left half; the right half is mirrored. */
export function mirrorHalf(rows: string[]): string[] {
  return rows.map((r) => r + [...r].reverse().join(''))
}

export function buildSprite(def: SpriteDef): Sprite {
  const pad = def.outline ? 1 : 0
  const h = def.rows.length
  const w = Math.max(...def.rows.map((r) => r.length))
  const canvas = document.createElement('canvas')
  canvas.width = w + pad * 2
  canvas.height = h + pad * 2
  const ctx = canvas.getContext('2d')!
  const opaque = (x: number, y: number) => {
    const c = def.rows[y]?.[x]
    return c !== undefined && c !== '.' && c !== ' '
  }
  if (def.outline) {
    ctx.fillStyle = def.outline
    for (let y = -1; y <= h; y++)
      for (let x = -1; x <= w; x++)
        if (!opaque(x, y) && (opaque(x - 1, y) || opaque(x + 1, y) || opaque(x, y - 1) || opaque(x, y + 1)))
          ctx.fillRect(x + pad, y + pad, 1, 1)
  }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = def.rows[y][x]
      if (!opaque(x, y)) continue
      const color = def.palette[c]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(x + pad, y + pad, 1, 1)
    }
  return { canvas, w: canvas.width, h: canvas.height }
}

export function drawSprite(ctx: CanvasRenderingContext2D, s: Sprite, x: number, y: number) {
  ctx.drawImage(s.canvas, Math.round(x), Math.round(y))
}
