import { Euler, Quaternion } from 'three'
import { flow, smooth, step } from './flow'

/**
 * Testimonials made of blocks. Between two cards, the blocks of the one leaving fly
 * over and build the one arriving, so a single set of blocks carries through them all.
 */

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
      x: Math.random() - 0.5,
      y: Math.random() - 0.5,
      z: Math.random() * 30 - 10,
      delay: Math.random(),
      turn: new Quaternion().setFromEuler(
        new Euler((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3),
      ),
    }))
  return loose
}

/** Screen position of the card being built, and the size of one block on it. */
export function currentCard(track: HTMLElement, count: number) {
  const card = track.children[step(flow.at).to] as HTMLElement
  const r = card.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, cell: r.width / mosaic(card, count).cols }
}

/** 0 when the blocks form a card, 1 when they are furthest from doing so. */
export function looseness() {
  const { to, flight } = step(flow.at)
  return to === 0 ? 1 - smooth(flight) : Math.sin(Math.PI * flight) ** 2
}

const rest = new Quaternion()
const q = new Quaternion()

/** Writes position, scale, rotation and colour for every block, in cells from the arriving card's centre. */
export function writeCards(track: HTMLElement, goal: Float32Array, count: number, stride: number) {
  const { to, flight } = step(flow.at)
  // Cards share one size, so a block keeps its place on the grid from card to card.
  const next = mosaic(track.children[to] as HTMLElement, count)
  const from = to > 0 ? mosaic(track.children[to - 1] as HTMLElement, count) : null
  const { cols, rows, ratio } = next
  const gap = (flow.spacing / (track.children[to] as HTMLElement).offsetWidth) * cols
  const parts = scatter(count)
  for (let i = 0; i < count; i++) {
    const o = i * stride
    const col = i % cols
    const row = Math.floor(i / cols)
    if (row >= rows) {
      goal.fill(0, o + 3, o + 6)
      continue
    }
    const part = parts[i]
    // Blocks nearest the arriving card set off first, a little unevenly.
    const order = from ? 1 - col / cols : col / cols
    const t = smooth((flight - order * 0.28 - part.delay * 0.27) / 0.45)
    const away = from ? Math.sin(Math.PI * t) : 1 - t
    const spread = from ? 0.35 : 0.8
    goal[o] = col - (cols - 1) / 2 - (from ? gap * (1 - t) : 0) + part.x * cols * spread * away
    goal[o + 1] = ((rows - 1) / 2 - row) * ratio + part.y * rows * 0.35 * away
    goal[o + 2] = -0.5 + part.z * away
    const size = 1 - 0.1 * away
    goal[o + 3] = size
    goal[o + 4] = size * (1 + (ratio - 1) * (1 - away))
    goal[o + 5] = size
    q.copy(rest).slerp(part.turn, away)
    goal[o + 6] = q.x
    goal[o + 7] = q.y
    goal[o + 8] = q.z
    goal[o + 9] = q.w
    for (let k = 0; k < 3; k++) {
      const c = next.colors[i * 3 + k]
      goal[o + 10 + k] = from ? from.colors[i * 3 + k] * (1 - t) + c * t : c
    }
  }
  return { to, gap }
}
