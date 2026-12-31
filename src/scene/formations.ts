import { Euler, Quaternion, Vector3 } from 'three'
import type { LayoutName } from './bus'
import { LAND } from './land'
import { FACE, portraitCells } from './portraits'

export type Block = {
  p: [number, number, number]
  s: [number, number, number]
  c: string
  q?: Quaternion
}

export type FormationName = 'wall' | 'globe' | 'steps' | 'cards' | 'towers' | 'portrait' | 'hello'

export type SceneState = { layout: LayoutName; role: number; skill: number; person: number }

export const COLORS = {
  ink: '#17130f',
  white: '#ffffff',
  mist: '#dfe2ea',
  blue: '#2438e8',
  tangerine: '#ff5a2a',
  pink: '#ffb3cc',
} as const
const { ink, white, mist, blue, tangerine, pink } = COLORS

/** Resting [pitch, yaw] of each formation. */
export const POSE: Record<FormationName, [number, number]> = {
  wall: [0.22, -0.5],
  globe: [0.3, 0],
  steps: [0.5, -0.65],
  cards: [0.12, -0.26],
  towers: [0.42, -0.6],
  portrait: [0.1, -0.32],
  hello: [0.12, -0.28],
}

/* ---------- Wall: a relief of interface layouts ---------- */

const W = 40
const H = 28
/** x, y, width, height, colour, raise. Origin is the top left corner. */
type Rect = [number, number, number, number, string, number]

const CHROME: Rect[] = [
  [0, 0, W, 3, ink, 1],
  [1, 1, 1, 1, tangerine, 1.6],
  [3, 1, 1, 1, pink, 1.6],
  [5, 1, 1, 1, white, 1.6],
]

const LAYOUTS: Record<LayoutName, Rect[]> = {
  dashboard: [
    [0, 3, 8, 25, blue, 1],
    [2, 6, 4, 1, white, 1.6],
    [2, 9, 4, 1, pink, 1.6],
    [2, 12, 4, 1, pink, 1.6],
    [2, 15, 4, 1, pink, 1.6],
    [10, 5, 8, 5, pink, 2],
    [20, 5, 8, 5, tangerine, 2],
    [30, 5, 8, 5, pink, 2],
    ...[4, 7, 5, 9, 8, 12, 10].map(
      (h, i): Rect => [10 + i * 4, 26 - h, 3, h, i === 5 ? tangerine : blue, 1.5 + h / 5],
    ),
  ],
  storefront: [
    [2, 5, 36, 9, tangerine, 1.8],
    [4, 7, 12, 2, white, 2.6],
    [4, 11, 6, 2, ink, 3.2],
    [28, 6, 8, 7, pink, 4],
    ...[0, 1, 2, 3].flatMap((i): Rect[] => [
      [2 + i * 9.34, 16, 8, 7, i % 2 ? pink : blue, 2.2],
      [2 + i * 9.34, 24, 6, 1, ink, 1],
      [2 + i * 9.34, 26, 3, 1, tangerine, 1],
    ]),
  ],
  chat: [
    [2, 5, 18, 4, pink, 2],
    [18, 11, 20, 5, blue, 2.4],
    [20, 13, 14, 1, white, 3],
    [2, 18, 14, 4, pink, 2],
    [2, 24, 31, 3, white, 1.8],
    [35, 24, 3, 3, tangerine, 3],
  ],
  profile: [
    [0, 3, W, 8, pink, 1],
    [5, 6, 6, 1, tangerine, 3],
    [4, 7, 8, 7, tangerine, 3],
    [5, 14, 6, 1, tangerine, 3],
    [15, 13, 16, 2, ink, 1.4],
    [32, 13, 6, 2, blue, 2.4],
    [4, 17, 34, 1, mist, 1.2],
    [4, 20, 10, 6, blue, 2],
    [16, 20, 10, 6, blue, 2],
    [28, 20, 10, 6, tangerine, 2],
  ],
}

function wall(layout: LayoutName): Block[] {
  const cells: { c: string; z: number }[] = Array.from({ length: W * H }, () => ({ c: white, z: 0 }))
  for (const [x, y, w, h, c, z] of [...CHROME, ...LAYOUTS[layout]]) {
    const x0 = Math.round(x)
    for (let j = y; j < Math.min(H, y + h); j++)
      for (let i = x0; i < Math.min(W, x0 + w); i++) cells[j * W + i] = { c, z }
  }
  return cells.map(({ c, z }, i) => {
    const depth = 1 + z
    return {
      p: [(i % W) - (W - 1) / 2, (H - 1) / 2 - Math.floor(i / W), depth / 2],
      s: [0.92, 0.92, depth],
      c,
    }
  })
}

/* ---------- Globe: land from real coordinates, 15 markets in orbit ---------- */

export const GLOBE_RADIUS = 10

function globe(): Block[] {
  const forward = new Vector3(0, 0, 1)
  const land = LAND.map(([lat, lon]): Block => {
    const a = (lat * Math.PI) / 180
    const b = (lon * Math.PI) / 180
    const n = new Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b))
    const lift = 0.7 + 0.35 * Math.sin(lat * 0.21) * Math.cos(lon * 0.13)
    const r = GLOBE_RADIUS + lift / 2
    return {
      p: [n.x * r, n.y * r, n.z * r],
      s: [0.62, 0.62, lift],
      c: white,
      q: new Quaternion().setFromUnitVectors(forward, n),
    }
  })
  const markets: Block[] = []
  for (let m = 0; m < 15; m++) {
    const a = (m / 15) * Math.PI * 2
    const q = new Quaternion().setFromEuler(new Euler(0, a, 0))
    for (let v = 0; v < 27; v++) {
      const local = new Vector3((v % 3) - 1, (Math.floor(v / 3) % 3) - 1, Math.floor(v / 9) - 1)
        .multiplyScalar(0.5)
        .applyQuaternion(q)
      markets.push({
        p: [Math.sin(a) * 14 + local.x, Math.sin(a) * 3.2 + local.y, Math.cos(a) * 14 + local.z],
        s: [0.46, 0.46, 0.46],
        c: m % 3 === 0 ? pink : tangerine,
        q,
      })
    }
  }
  return [...land, ...markets]
}

/* ---------- Steps: one per role, with a flag on the top one ---------- */

function steps(role: number): Block[] {
  const out: Block[] = []
  const size = 6
  for (let step = 0; step < 3; step++) {
    const height = (step + 1) * 4
    for (let y = 0; y < height; y++)
      for (let x = 0; x < size; x++)
        for (let z = 0; z < size; z++) {
          const top = y === height - 1
          out.push({
            p: [step * size + x - 8.5, y - 6, z - 2.5],
            s: [0.92, 0.92, 0.92],
            c: step === role ? (top ? tangerine : blue) : white,
          })
        }
  }
  for (let y = 0; y < 8; y++) out.push({ p: [6.5, 6 + y, 0.5], s: [0.5, 1, 0.5], c: ink })
  for (let x = 0; x < 5; x++)
    for (let y = 0; y < 3; y++)
      out.push({ p: [7.4 + x, 11 + y, 0.5 + Math.sin(x) * 0.4], s: [0.92, 0.92, 0.5], c: tangerine })
  return out
}

/* ---------- Pixel letters shared by the cards and the greeting ---------- */

const GLYPHS: Record<string, string[]> = {
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  h: ['1000', '1000', '1110', '1001', '1001', '1001', '1001'],
  e: ['0000', '0000', '0110', '1001', '1111', '1000', '0111'],
  l: ['1', '1', '1', '1', '1', '1', '1'],
  o: ['0000', '0000', '0110', '1001', '1001', '1001', '0110'],
}

/* ---------- Cards: a planning poker hand of 3, 5, 8 ---------- */

function cards(): Block[] {
  const w = 14
  const h = 19
  const hand = [
    { glyph: '3', x: -15.5, z: -1.5, tilt: 0.2, y: -1, body: tangerine, mark: ink },
    { glyph: '5', x: 0, z: 0, tilt: 0, y: 0.6, body: blue, mark: white },
    { glyph: '8', x: 15.5, z: 1.5, tilt: -0.2, y: -1, body: pink, mark: ink },
  ]
  return hand.flatMap(({ glyph, x, y, z, tilt, body, mark }) => {
    const q = new Quaternion().setFromEuler(new Euler(0, 0, tilt))
    const out: Block[] = []
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const corner = (i === 0 || i === w - 1) && (j === 0 || j === h - 1)
        if (corner) continue
        const on = GLYPHS[glyph][Math.floor((j - 2.5) / 2)]?.[Math.floor((i - 2) / 2)] === '1'
        const depth = on ? 2.2 : 1
        const v = new Vector3(i - (w - 1) / 2, (h - 1) / 2 - j, depth / 2).applyQuaternion(q)
        out.push({ p: [v.x + x, v.y + y, v.z + z], s: [0.92, 0.92, depth], c: on ? mark : body, q })
      }
    return out
  })
}

/* ---------- Towers: one layer per skill ---------- */

/** Layers in each tower, bottom up. Must match the skill groups in content.ts. */
let towerHeights = [5, 7, 5, 14]
export function setTowerHeights(heights: number[]) {
  towerHeights = heights
}

function towers(skill: number): Block[] {
  const out: Block[] = []
  const tones = [white, blue, pink, ink]
  let layer = 0
  towerHeights.forEach((height, t) => {
    for (let y = 0; y < height; y++, layer++) {
      const active = layer === skill
      const spread = active ? 1.35 : 1
      for (let i = 0; i < 36; i++) {
        const x = (i % 6) - 2.5
        const z = Math.floor(i / 6) - 2.5
        out.push({
          p: [(t - 1.5) * 8 + x * spread, y - 6, z * spread],
          s: [0.92 * spread, 0.86, 0.92 * spread],
          c: active ? (t === 0 ? blue : white) : tones[t],
        })
      }
    }
  })
  return out
}

/* ---------- Portrait: a speech bubble holding a face or an initial ---------- */

function portrait(person: number): Block[] {
  const { cells, edge } = portraitCells(person)
  const at = (x: number, y: number, c: string, z: number): Block => ({
    p: [x - (FACE - 1) / 2, (FACE - 1) / 2 + 4 - y, (1 + z) / 2],
    s: [0.92, 0.92, 1 + z],
    c,
  })
  const out: Block[] = []
  cells.forEach(({ c, z }, i) => {
    const x = i % FACE
    const y = Math.floor(i / FACE)
    // Rounded corners.
    const cx = Math.min(x, FACE - 1 - x)
    const cy = Math.min(y, FACE - 1 - y)
    if (cx + cy >= 3) out.push(at(x, y, c, z))
  })
  // The tail of the bubble points at the quote on the left.
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7 - j; i++) out.push(at(5 + i, FACE + j, edge, 0.4))
  return out
}

/* ---------- Greeting ---------- */

function hello(): Block[] {
  const out: Block[] = []
  const tones = [white, pink, tangerine, blue, white]
  let cursor = 0
  ;[...'hello'].forEach((letter, n) => {
    const rows = GLYPHS[letter]
    rows.forEach((row, j) =>
      [...row].forEach((bit, i) => {
        if (bit !== '1') return
        for (let v = 0; v < 16; v++)
          out.push({
            p: [(cursor + i) * 2 + (v % 2), -j * 2 - (Math.floor(v / 2) % 2), Math.floor(v / 4)],
            s: [0.92, 0.92, 0.92],
            c: tones[n],
          })
      }),
    )
    cursor += rows[0].length + 1
  })
  return out.map((b) => ({ ...b, p: [b.p[0] - cursor + 1.5, b.p[1] + 6.5, b.p[2] - 1.5] }))
}

export function build(name: FormationName, state: SceneState): Block[] {
  switch (name) {
    case 'wall':
      return wall(state.layout)
    case 'globe':
      return globe()
    case 'steps':
      return steps(state.role)
    case 'cards':
      return cards()
    case 'towers':
      return towers(state.skill)
    case 'portrait':
      return portrait(state.person)
    case 'hello':
      return hello()
  }
}
