/**
 * How far the testimonials have scrolled. People.tsx writes it and the 3D scene reads it.
 * Kept apart from quotes.ts so the page does not have to load three.js up front.
 */
export const flow = {
  pinned: false,
  /** Which card is centred. 1.5 is halfway from the second card to the third. */
  at: 0,
  /** Pixels between the centres of neighbouring cards. */
  spacing: 1,
}

/** Where the first card starts: on its way in from the right. */
export const START = -0.45

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
export const smooth = (v: number) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}

/** The blocks fly in this part of the way from one card to the next. */
const LIFT_OFF = 0.1
const LANDED = 0.84

/** The card being built, and how far along that is from 0 to 1. */
export function step(at: number) {
  const to = Math.max(0, Math.ceil(at))
  const q = to === 0 ? 1 - at / START : at - (to - 1)
  const start = to === 0 ? 0 : LIFT_OFF
  return { to, q, flight: clamp01((q - start) / (LANDED - start)) }
}

/** A card is clear at the centre and hands over to its blocks on either side. */
export function cardOpacity(card: number, at: number) {
  const { to, q } = step(at)
  if (card === to) return smooth((q - LANDED) / 0.13)
  return card === to - 1 ? 1 - smooth(q / LIFT_OFF) : 0
}
