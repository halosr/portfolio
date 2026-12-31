import type { PointerEvent } from 'react'
import { featured, projects } from '../content'

const PALETTE: Record<string, string> = {
  a: '#ffffff',
  b: 'var(--art)',
  c: 'var(--ink)',
  d: '#ffd0df',
}

function PixelArt({ rows }: { rows: readonly string[] }) {
  return (
    <svg className="art" viewBox="0 0 10 10" aria-hidden="true">
      {rows.flatMap((row, y) =>
        [...row].map(
          (cell, x) =>
            cell !== '.' && (
              <rect key={`${x}-${y}`} x={x + 0.04} y={y + 0.04} width={0.92} height={0.92} rx={0.14} fill={PALETTE[cell]} />
            ),
        ),
      )}
    </svg>
  )
}

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 12}deg`)
  e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`)
}

function settle(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty('--rx')
  e.currentTarget.style.removeProperty('--ry')
}

export function Work() {
  return (
    <section id="work" className="field split work">
      <div className="copy">
        <h2 className="rise">Things I build on my own time</h2>
        <h3 className="project-name rise">{featured.title}</h3>
        <p className="lead rise">{featured.summary}</p>
        <ul className="points rise">
          {featured.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="meta">{featured.stack}</p>
        <p className="actions">
          <a className="button" href={featured.href}>
            View Jiraffe on GitHub
          </a>
        </p>
      </div>
      <div className="stage" data-stage="cards" />
      <ul className="projects">
        {projects.map(({ title, summary, stack, links, tone, art }) => (
          <li key={title} className="project" data-tone={tone} onPointerMove={tilt} onPointerLeave={settle}>
            <article>
              <PixelArt rows={art} />
              <h3>{title}</h3>
              <p>{summary}</p>
              <p className="meta">{stack}</p>
              <p className="links">
                {links.map(({ label, href }) => (
                  <a key={href} href={href} aria-label={`${title}: ${label.toLowerCase()} on GitHub`}>
                    {label}
                  </a>
                ))}
              </p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  )
}
