import { nav, profile } from '../content'

export function Nav() {
  return (
    <header className="nav">
      <a className="nav-name" href="#top">
        {profile.name}
      </a>
      <nav aria-label="Main">
        <ul>
          {nav.map(({ label, href }) => (
            <li key={href}>
              <a href={href}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <button className="nav-toggle" type="button" popoverTarget="menu">
        Menu
      </button>
      <div id="menu" popover="auto">
        <ul>
          {nav.map(({ label, href }) => (
            <li key={href}>
              <a href={href} onClick={() => document.getElementById('menu')?.hidePopover()}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
