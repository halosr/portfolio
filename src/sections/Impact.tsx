import { results } from '../content'

export function Impact() {
  return (
    <section id="impact" className="field split impact">
      <div className="copy">
        <h2 className="rise">One platform, 6M+ people, 15 markets</h2>
        <p className="lead rise">
          At Accenture I helped deliver a consumer platform across 15 markets. With AEM, React, Redux and AWS
          Amplify, we cut the time to launch a new market by two thirds.
        </p>
        <dl className="bars rise">
          <div>
            <dt>Market rollout before</dt>
            <dd>6 months</dd>
          </div>
          <div>
            <dt>Market rollout after</dt>
            <dd>2 months</dd>
          </div>
        </dl>
        <ul className="results">
          {results.map(({ value, label }) => (
            <li key={label} className="rise">
              <strong>{value}</strong>
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="stage" data-stage="globe" />
    </section>
  )
}
