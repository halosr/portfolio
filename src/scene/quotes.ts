import { Euler, Quaternion } from 'three'

/**
 * Testimonials travel right to left. Each one starts as loose blocks and is a
 * finished card by the time it reaches the centre of the screen.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => v * v * (3 - 2 * v)

/** The blocks are fully joined here; from here to 1 the real card fades in over them. */
const JOINED = 0.8

/** How far a card has come together: 0 off to the right, 1 at the centre and beyond. */
export function assembly(center: number, viewport: number, spacing: number) {
  return clamp01(1 - ((center - viewport / 2) / spacing - 0.04) / 0.86)
}

export const cardOpacity = (progress: number) => smooth(clamp01((progress - JOINED) / (0.97 - JOINED)))

type Mosaic = { key: string; cols: number; rows: number; ratio: number; colors: Float32Array }
const mosaics = new WeakMap<HTMLElement, Mosaic>()

const toLinear = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)

/** A low resolution picture of the card, with its photo and a bar for each line of text. */
function mosaic(card: HTMLElement, count: number): Mosaic {
  const box = card.getBoundingClientRect()
  const photo = card.querySelector<HTMLImageElement>('img.photo')
  const ready = !photo || (photo.complete && photo.naturalWidth > 0)
  const key = `${Math.round(box.width)}x${Math.round(box.height)}:${ready}`
  const cached = mosaics.get(card)
  if (cached?.key === key) return cached

  const cols = Math.floor(Math.sqrt((count * box.width) / box.height))
  const rows = Math.floor(count / cols)
  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, cols, rows)
  ctx.scale(cols / box.width, rows / box.height)
  ctx.translate(-box.left, -box.top)
  ctx.fillStyle = 'rgb(23 19 15 / 0.6)'
  const range = document.createRange()
  for (const p of card.querySelectorAll('p')) {
    range.selectNodeContents(p)
    for (const r of range.getClientRects()) ctx.fillRect(r.left, r.top + r.height * 0.2, r.width, r.height * 0.6)
  }
  if (photo && ready) {
    const r = photo.getBoundingClientRect()
    const edge = r.width * 0.045
    ctx.fillStyle = '#ff5a2a'
    ctx.fillRect(r.left + edge, r.top + edge, r.width, r.height)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(photo, r.left, r.top, r.width, r.height)
  }
  const { data } = ctx.getImageData(0, 0, cols, rows)
  const colors = new Float32Array(cols * rows * 3)
  for (let i = 0; i < cols * rows; i++)
    for (let k = 0; k < 3; k++) colors[i * 3 + k] = toLinear(data[i * 4 + k])
  const made = { key, cols, rows, ratio: box.height / rows / (box.width / cols), colors }
  mosaics.set(card, made)
  return made
}

type Loose = { x: number; y: number; z: number; delay: number; turn: Quaternion }
let loose: Loose[] = []

function scatter(count: number) {
  if (loose.length !== count)
    loose = Array.from({ length: count }, () => ({
      x: Math.random() * 1.1 - 0.15,
      y: (Math.random() - 0.5) * 1.5,
      z: Math.random() * 34 - 12,
      delay: Math.random(),
      turn: new Quaternion().setFromEuler(
        new Euler((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3),
      ),
    }))
  return loose
}

export type QuoteView = { left: number; top: number; width: number; height: number; cell: number; progress: number }

/** The card being put together: the first one that has not passed the centre. */
export function activeCard(track: HTMLElement): number {
  const cards = [...track.children]
  const middle = document.documentElement.clientWidth / 2
  const i = cards.findIndex((card) => {
    const r = card.getBoundingClientRect()
    return r.left + r.width / 2 > middle - 6
  })
  return i < 0 ? cards.length - 1 : i
}

export function viewCard(track: HTMLElement, index: number, count: number): QuoteView {
  const card = track.children[index] as HTMLElement
  const r = card.getBoundingClientRect()
  const { cols } = mosaic(card, count)
  const spacing = Number(track.dataset.spacing) || r.width
  return {
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
    cell: r.width / cols,
    progress: assembly(r.left + r.width / 2, document.documentElement.clientWidth, spacing),
  }
}

const rest = new Quaternion()
const q = new Quaternion()

/** Writes position, scale, rotation and colour for every block, in units of one cell. */
export function writeCard(track: HTMLElement, index: number, progress: number, goal: Float32Array, count: number, stride: number) {
  const { cols, rows, ratio, colors } = mosaic(track.children[index] as HTMLElement, count)
  const parts = scatter(count)
  const joined = clamp01(progress / JOINED)
  for (let i = 0; i < count; i++) {
    const o = i * stride
    const col = i % cols
    const row = Math.floor(i / cols)
    if (row >= rows) {
      goal.fill(0, o + 3, o + 6)
      continue
    }
    const part = parts[i]
    // The leading edge joins first, with some randomness so it looks like a swarm.
    const delay = (col / cols) * 0.35 + part.delay * 0.3
    const t = smooth(clamp01((joined - delay) / (1 - 0.65)))
    const away = 1 - t
    goal[o] = col - (cols - 1) / 2 + part.x * cols * away
    goal[o + 1] = ((rows - 1) / 2 - row) * ratio + part.y * rows * away
    goal[o + 2] = -0.5 + part.z * away
    // Blocks grow in from nothing, so moving on to the next card never pops.
    const size = clamp01(joined * 9 - part.delay) * (0.9 + 0.1 * t)
    goal[o + 3] = size
    goal[o + 4] = size * (1 + (ratio - 1) * t)
    goal[o + 5] = size
    q.copy(part.turn).slerp(rest, t)
    goal[o + 6] = q.x
    goal[o + 7] = q.y
    goal[o + 8] = q.z
    goal[o + 9] = q.w
    goal[o + 10] = colors[i * 3]
    goal[o + 11] = colors[i * 3 + 1]
    goal[o + 12] = colors[i * 3 + 2]
  }
}
