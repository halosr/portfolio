import { useEffect, useState } from 'react'
import { profile } from '../content'
import { setBus, type LayoutName } from '../scene/bus'

const LAYOUTS: { name: LayoutName; label: string }[] = [
  { name: 'dashboard', label: 'Show me a dashboard' },
  { name: 'storefront', label: 'Make it a storefront' },
  { name: 'chat', label: 'Turn it into a chat' },
  { name: 'profile', label: 'Build a profile' },
]

export function Hero() {
  const [layout, setLayout] = useState<LayoutName>('dashboard')
  const [touched, setTouched] = useState(false)

  useEffect(() => setBus({ layout }), [layout])

  // Play through the layouts once, then rest. Any choice stops it.
  useEffect(() => {
    if (touched || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timers = [...LAYOUTS.slice(1), LAYOUTS[0]].map(({ name }, i) =>
      setTimeout(() => setLayout(name), 4200 * (i + 1)),
    )
    return () => timers.forEach(clearTimeout)
  }, [touched])

  return (
    <section id="top" className="field hero">
      <div className="hero-copy">
        <h1>{profile.name}</h1>
        <p className="lead">
          I’m a frontend engineer in {profile.location}. I build fast, accessible interfaces in React and
          TypeScript, lead a team of five, and prototype UI that assembles itself from a conversation.
        </p>
        <p className="actions">
          <a className="button" href="#work">
            See my work
          </a>
          <a className="button quiet" href="#contact">
            Get in touch
          </a>
        </p>
      </div>
      <div className="stage" data-stage="wall" />
      <div className="prompts" role="group" aria-label="Rearrange the 3D interface">
        {LAYOUTS.map(({ name, label }) => (
          <button
            key={name}
            type="button"
            aria-pressed={layout === name}
            onClick={() => {
              setTouched(true)
              setLayout(name)
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}
