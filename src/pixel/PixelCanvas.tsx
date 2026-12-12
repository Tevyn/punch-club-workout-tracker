import { useEffect, useRef } from 'react'

interface Props {
  /** Logical (art) resolution. Displayed at the largest integer scale that fits. */
  width: number
  height: number
  draw: (ctx: CanvasRenderingContext2D, now: number) => void
  className?: string
}

export function PixelCanvas({ width, height, draw, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef(draw)
  drawRef.current = draw

  useEffect(() => {
    const canvas = canvasRef.current!
    const parent = canvas.parentElement!
    const fit = () => {
      const scale = Math.max(1, Math.floor(parent.clientWidth / width))
      canvas.style.width = `${width * scale}px`
      canvas.style.height = `${height * scale}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(parent)

    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingEnabled = false
    let raf = 0
    const loop = (now: number) => {
      ctx.clearRect(0, 0, width, height)
      drawRef.current(ctx, now)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [width, height])

  return <canvas ref={canvasRef} width={width} height={height} className={`pixel-canvas ${className ?? ''}`} />
}
