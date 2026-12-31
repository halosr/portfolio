import { skills } from '../content'
import { setBus } from '../scene/bus'

const offsets = skills.map((_, g) => skills.slice(0, g).reduce((sum, { items }) => sum + items.length, 0))

export function Skills() {
  return (
    <section id="skills" className="field split skills">
      <div className="copy">
        <h2 className="rise">Each layer is something I work with</h2>
        <p className="lead rise hint">Point at a skill to pull its layer out of the tower.</p>
        <div className="skill-groups" onPointerLeave={() => setBus({ skill: -1 })}>
          {skills.map(({ group, items }, g) => (
            <div key={group} data-tower={g}>
              <h3>{group}</h3>
              <ul>
                {items.map((item, i) => (
                  <li key={item} onPointerEnter={() => setBus({ skill: offsets[g] + i })}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="stage" data-stage="towers" />
    </section>
  )
}
