import { lazy, Suspense, useEffect, useState } from 'react'
import { Contact } from './sections/Contact'
import { Experience } from './sections/Experience'
import { Hero } from './sections/Hero'
import { Impact } from './sections/Impact'
import { Nav } from './sections/Nav'
import { People } from './sections/People'
import { Skills } from './sections/Skills'
import { Work } from './sections/Work'

const SceneCanvas = lazy(() => import('./scene/SceneCanvas'))

export default function App() {
  // The page is prerendered, so the scene waits for the browser.
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav />
      {mounted && (
        <Suspense>
          <SceneCanvas />
        </Suspense>
      )}
      <main id="main">
        <Hero />
        <Impact />
        <Experience />
        <Work />
        <Skills />
        <People />
        <Contact />
      </main>
    </>
  )
}
