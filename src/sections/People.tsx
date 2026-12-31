import { useRef } from 'react'
import { people, type Person } from '../content'
import { setBus } from '../scene/bus'
import { useActiveItem } from './useActiveItem'

/** Shown on the dev server only, so gaps are easy to spot and never reach visitors. */
function Missing({ person }: { person: Person }) {
  const gaps = [
    !person.quote.length && 'quote (hidden on the live site until added)',
    (!person.photo || person.photo.includes('/avatar-')) && 'photo',
    !person.linkedin && 'LinkedIn link',
  ].filter(Boolean)
  if (!import.meta.env.DEV || !gaps.length) return null
  return <p className="todo">Still to add: {gaps.join(', ')}</p>
}

export function People() {
  const list = useRef<HTMLUListElement>(null)

  // The blocks build a portrait of whoever is being read.
  useActiveItem(list, (person) => setBus({ person }))

  return (
    <section id="people" className="field split people">
      <div className="copy">
        <h2 className="rise">What teammates say about me</h2>
        <ul className="quotes" ref={list}>
          {people.map((person, index) => (
            <li key={person.name} data-index={index}>
              <figure>
                {person.quote.length > 0 && (
                  <blockquote>
                    {person.quote.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </blockquote>
                )}
                <Missing person={person} />
                <figcaption>
                  {person.photo ? (
                    <img className="photo" src={person.photo} alt="" width={72} height={72} loading="lazy" />
                  ) : (
                    <span className="photo" aria-hidden="true">
                      {person.name[0]}
                    </span>
                  )}
                  <div>
                    <p className="who">{person.name}</p>
                    {person.relation && <p className="meta">{person.relation}</p>}
                    {person.linkedin && (
                      <a className="linkedin" href={person.linkedin} aria-label={`${person.name} on LinkedIn`}>
                        LinkedIn
                      </a>
                    )}
                  </div>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      <div className="stage" data-stage="portrait" />
    </section>
  )
}
