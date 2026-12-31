import { useEffect, useRef } from 'react'
import { recognition, roles } from '../content'
import { setBus } from '../scene/bus'

export function Experience() {
  const list = useRef<HTMLOListElement>(null)

  // Light up the step for whichever role is crossing the middle of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries)
          if (isIntersecting) setBus({ role: Number((target as HTMLElement).dataset.role) })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    for (const item of list.current!.children) observer.observe(item)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="experience" className="field split experience">
      <div className="copy">
        <h2 className="rise">Three roles, each a step up</h2>
        <ol className="roles" ref={list} reversed>
          {roles
            .map((role, index) => ({ ...role, index }))
            .reverse()
            .map(({ title, dates, place, points, index }) => (
              <li key={title} data-role={index}>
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
