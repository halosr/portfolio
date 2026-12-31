import { useEffect, useRef, type FocusEvent } from 'react'
import { people, type Person } from '../content'
import { assembly, cardOpacity } from '../scene/quotes'

/** Wording a person has not approved yet, from .env.development.local. Never part of a build. */
const draftFor = ({ name, quote }: Person): string | undefined =>
  import.meta.env.DEV && !quote.length ? import.meta.env[`VITE_DRAFT_${name.toUpperCase()}`] : undefined

/** Shown on the dev server only, so gaps are easy to spot and never reach visitors. */
function Missing({ person }: { person: Person }) {
  const gaps = [
    !person.quote.length && 'approved quote (hidden on the live site until added)',
    (!person.photo || person.photo.includes('/avatar-')) && 'photo',
    !person.linkedin && 'LinkedIn link',
  ].filter(Boolean)
  if (!import.meta.env.DEV || !gaps.length) return null
  return (
    <p className="todo">
      {draftFor(person) && 'This is a draft, not their words yet. '}Still to add: {gaps.join(', ')}
    </p>
  )
}

/** Screens of scrolling per card, and the share of it spent moving. The rest is for reading. */
const SCREENS = 1.25
const MOVING = 0.62

/** Which card is centred after `u` cards' worth of scrolling. Starts with the first one on its way in. */
function centred(u: number, count: number) {
  const card = Math.min(Math.floor(u), count - 1)
  const f = Math.min((u - card) / MOVING, 1)
  const from = card === 0 ? -0.62 : card - 1
  return from + (card - from) * f * f * (3 - 2 * f)
}

export function People() {
  const section = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)

  // Pin the section and turn scrolling down into cards moving right to left. Without room
  // for a whole card, or with reduced motion, the cards stay in a plain list.
  useEffect(() => {
    const root = section.current!
    const row = track.current!
    const cards = [...row.children] as HTMLElement[]
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let pinned = false
    let spacing = 0

    const move = () => {
      if (!pinned) return
      const view = document.documentElement.clientWidth
      const width = cards[0].offsetWidth
      const scrolled = Math.max(0, -root.getBoundingClientRect().top)
      const length = root.offsetHeight - panel.current!.offsetHeight
      const at = centred((scrolled / length) * cards.length, cards.length)
      row.style.transform = `translate3d(${view / 2 - width / 2 - at * spacing}px, 0, 0)`
      cards.forEach((card, i) => {
        card.style.opacity = String(cardOpacity(assembly(view / 2 + (i - at) * spacing, view, spacing)))
      })
    }

    const resize = () => {
      root.classList.remove('pinned')
      const tallest = Math.max(...cards.map((card) => card.offsetHeight))
      const heading = root.querySelector('h2')!.offsetHeight
      pinned = !still.matches && tallest + heading + 130 <= window.innerHeight
      root.classList.toggle('pinned', pinned)
      if (pinned) {
        // Far enough apart that the next card waits just off screen.
        const width = cards[0].offsetWidth
        spacing = document.documentElement.clientWidth / 2 + width / 2 + 24
        row.style.columnGap = `${spacing - width}px`
        row.dataset.spacing = String(spacing)
        root.style.height = `calc(${cards.length * SCREENS * 100}vh + 100svh)`
      } else {
        root.style.height = row.style.transform = ''
        cards.forEach((card) => (card.style.opacity = ''))
      }
      move()
    }

    // Phones resize the window as their toolbar hides, so only react to a new width.
    let width = window.innerWidth
    const onResize = () => {
      if (window.innerWidth === width && window.matchMedia('(pointer: coarse)').matches) return
      width = window.innerWidth
      resize()
    }
    resize()
    void document.fonts.ready.then(resize)
    window.addEventListener('scroll', move, { passive: true })
    window.addEventListener('resize', onResize)
    still.addEventListener('change', resize)
    return () => {
      window.removeEventListener('scroll', move)
      window.removeEventListener('resize', onResize)
      still.removeEventListener('change', resize)
    }
  }, [])

  /** Tabbing to a link in a card that is off screen scrolls to that card. */
  function reveal(e: FocusEvent<HTMLLIElement>, index: number) {
    const root = section.current!
    const r = e.currentTarget.getBoundingClientRect()
    const centredNow = Math.abs(r.left + r.width / 2 - window.innerWidth / 2) < r.width / 2
    if (!root.classList.contains('pinned') || centredNow) return
    const length = root.offsetHeight - panel.current!.offsetHeight
    const top = root.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (length * (index + 0.8)) / people.length })
  }

  return (
    <section id="people" className="field people" ref={section}>
      <div className="panel" ref={panel}>
        <h2>What teammates say about me</h2>
        <ul className="quotes" data-stage="quotes" ref={track}>
          {people.map((person, index) => (
            <li key={person.name} onFocus={(e) => reveal(e, index)}>
              <figure>
                {person.photo ? (
                  <img className="photo" src={person.photo} alt="" width={420} height={420} />
                ) : (
                  <span className="photo" aria-hidden="true">
                    {person.name[0]}
                  </span>
                )}
                <figcaption>
                  <p className="who">{person.name}</p>
                  {person.relation && <p className="meta">{person.relation}</p>}
                </figcaption>
                <blockquote>
                  {person.quote.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {draftFor(person) && <p>{draftFor(person)}</p>}
                  <Missing person={person} />
                </blockquote>
                {person.linkedin && (
                  <a className="linkedin" href={person.linkedin} aria-label={`${person.name} on LinkedIn`}>
                    LinkedIn
                  </a>
                )}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
