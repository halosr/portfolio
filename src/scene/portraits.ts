import type { Person } from '../content'
import { setBus } from './bus'

/** Portraits are FACE by FACE blocks. */
export const FACE = 33

type Portrait = { cells: { c: string; z: number }[]; edge: string }

const TONES = ['#ffb3cc', '#ff5a2a', '#ffffff']
const INK = '#17130f'
const portraits: Portrait[] = []

function sample(draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = FACE
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'
  draw(ctx)
  const { data } = ctx.getImageData(0, 0, FACE, FACE)
  return Array.from({ length: FACE * FACE }, (_, i) => [...data.slice(i * 4, i * 4 + 4)])
}

function fromInitial(name: string, index: number): Portrait {
  const edge = TONES[index % TONES.length]
  const pixels = sample((ctx) => {
    ctx.font = `750 ${FACE * 0.86}px 'Funnel Display Variable', system-ui, sans-serif`
    ctx.textAlign = 'center'
    const m = ctx.measureText(name[0])
    ctx.fillText(name[0], FACE / 2, (FACE + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
  })
  return { edge, cells: pixels.map(([, , , a]) => (a > 120 ? { c: INK, z: 2.4 } : { c: edge, z: 0.4 })) }
}

function fromPhoto(image: HTMLImageElement, edge: string): Portrait {
  const side = Math.min(image.naturalWidth, image.naturalHeight)
  const pixels = sample((ctx) =>
    // Centred across, and towards the top, where faces are in tall photos.
    ctx.drawImage(
      image,
      (image.naturalWidth - side) / 2,
      (image.naturalHeight - side) * 0.2,
      side,
      side,
      0,
      0,
      FACE,
      FACE,
    ),
  )
  return {
    edge,
    // Brighter areas stand further out, which gives the face some relief.
    cells: pixels.map(([r, g, b]) => ({
      c: `rgb(${r},${g},${b})`,
      z: 0.2 + ((r * 0.3 + g * 0.59 + b * 0.11) / 255) * 2.2,
    })),
  }
}

export function loadPortraits(people: Person[]) {
  people.forEach(({ name, photo }, i) => {
    portraits[i] = fromInitial(name, i)
    if (!photo) return
    const image = new Image()
    image.onload = () => {
      portraits[i] = fromPhoto(image, TONES[i % TONES.length])
      setBus({})
    }
    image.src = photo
  })
}

export const portraitCells = (person: number) => portraits[person]
