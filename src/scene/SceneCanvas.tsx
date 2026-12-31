import { useEffect, useRef } from 'react'
import { people, skills } from '../content'
import { start } from './engine'
import { setTowerHeights } from './formations'
import { loadPortraits } from './portraits'

export default function SceneCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    setTowerHeights(skills.map(({ items }) => items.length))
    try {
      loadPortraits(people)
      return start(ref.current!)
    } catch (error) {
      // No WebGL: the page still reads in full, so drop the space kept for the scene.
      console.warn('3D scene unavailable', error)
      document.documentElement.classList.add('no-scene')
    }
  }, [])

  return <canvas ref={ref} className="scene" aria-hidden="true" />
}
