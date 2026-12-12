import { getState } from '../store'

/** Synthesized chiptune blips; no audio assets. */
let ctx: AudioContext | null = null

function blip(freq: number, dur = 0.06, type: OscillatorType = 'square', vol = 0.04, delay = 0) {
  if (!getState().settings.sound) return
  ctx ??= new AudioContext()
  const t = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  gain.gain.setValueAtTime(vol, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + dur)
}

export const sfx = {
  rep: () => blip(196, 0.05, 'triangle', 0.05),
  land: () => blip(70, 0.1, 'triangle', 0.12),
  absorb: (i: number) => blip(520 + (i % 12) * 45, 0.05, 'square', 0.025),
  levelUp: () => [523, 659, 784, 1047].forEach((f, i) => blip(f, 0.12, 'square', 0.04, i * 0.09)),
  click: () => blip(330, 0.03, 'square', 0.02),
}
