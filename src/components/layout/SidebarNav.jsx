import { NavLink } from 'react-router-dom'
import { useMemo } from 'react'
import { useAppContext } from '@/app/AppProvider'
import { NAV_LINKS } from '../navigation/navLinks'
import NavIcon from '../navigation/NavIcon'

const SidebarNav = () => {
  const { state } = useAppContext()
  const businessName = state.settings?.businessName ?? 'SmallBiz Ledger'
  const inventoryEnabled = state.settings?.inventoryEnabled ?? true

  const links = useMemo(() => {
    return NAV_LINKS.filter((link) =>
      link.id === 'inventory' ? inventoryEnabled : true,
    )
  }, [inventoryEnabled])

  return (
    <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-6 lg:flex">
      <div className="px-2">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-brand-600">
          SmallBiz Ledger
        </p>
        <p className="text-base font-semibold text-slate-900">{businessName}</p>
        <p className="text-xs text-slate-500">GHS workspace</p>
      </div>
      <nav className="mt-6 flex-1 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.id}
            to={link.path}
            className={({ isActive }) =>
              [
                'group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition',
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <NavIcon
                  id={link.id}
                  className={`h-5 w-5 ${
                    isActive ? 'text-brand-600' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <div className="flex flex-col">
                  <span>{link.label}</span>
                  <span className="text-xs font-normal text-slate-500">
                    {link.description}
                  </span>
                </div>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="rounded-xl bg-slate-50 px-3 py-3 text-xs text-slate-500">
        <p className="font-semibold text-slate-700">Spec progress</p>
        <p>Milestone 1 scaffolding in progress. Features will light up soon.</p>
      </div>
    </aside>
  )
}

export default SidebarNav
