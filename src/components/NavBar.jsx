import { NavLink } from 'react-router-dom'

const LINKS = [
  { to: '/', label: 'Top Stocks' },
  { to: '/matrix', label: 'Screener Matrix' },
]

export default function NavBar() {
  return (
    <header className="bg-navy">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <div>
          <p className="font-display text-lg font-semibold text-header-ink">Swing Trade</p>
          <p className="text-xs text-header-ink-muted">Stocks with screener matrix — live data</p>
        </div>
        <nav className="flex gap-1">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent text-accent-ink'
                    : 'text-header-ink-muted hover:bg-white/10 hover:text-header-ink'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
