import { useRef } from 'react'
import { recognition, roles } from '../content'
import { setBus } from '../scene/bus'
import { useActiveItem } from './useActiveItem'

export function Experience() {
  const list = useRef<HTMLOListElement>(null)

  // Light up the step for whichever role is being read.
  useActiveItem(list, (role) => setBus({ role }))

  return (
    <section id="experience" className="field split experience">
      <div className="copy">
        <h2 className="rise">Three roles, each a step up</h2>
        <ol className="roles" ref={list} reversed>
          {roles
            .map((role, index) => ({ ...role, index }))
            .reverse()
            .map(({ title, dates, place, points, index }) => (
              <li key={title} data-index={index}>
                <h3>{title}</h3>
                <p className="meta">
                  {dates}, {place}
                </p>
                <ul>
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </li>
            ))}
        </ol>
        <ul className="recognition">
          {recognition.map(({ title, detail }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="stage" data-stage="steps" />
    </section>
  )
}
