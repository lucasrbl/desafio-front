import { Link, NavLink, useLocation } from 'react-router-dom'

const NAV_LINK_BASE_CLASS = 'rounded-md px-3 py-1.5 text-sm'

function getNavLinkClassName({ isActive }: { isActive: boolean }) {
  const stateClass = isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600'
  return `${NAV_LINK_BASE_CLASS} ${stateClass}`
}

export function Header() {
  const { search: currentFilters } = useLocation()

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link to="/anuncios" className="flex items-center gap-2 font-semibold">
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-lg bg-blue-600 text-sm font-bold text-white"
          >
            M
          </span>
          Mercado Local
        </Link>

        <nav className="hidden sm:block">
          <NavLink to="/anuncios" className={getNavLinkClassName}>
            Anúncios
          </NavLink>
        </nav>

        <Link
          to={{ pathname: '/anuncios/novo', search: currentFilters }}
          aria-label="Criar anúncio"
          className="ml-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <span className="hidden sm:inline">Criar anúncio</span> +
          <span className="sm:hidden">Criar</span>
        </Link>
      </div>
    </header>
  )
}
