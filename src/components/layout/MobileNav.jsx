import { NavLink } from 'react-router-dom'
import { useMemo } from 'react'
import { useAppContext } from '@/app/AppProvider'
import { NAV_LINKS } from '../navigation/navLinks'
import NavIcon from '../navigation/NavIcon'

const MobileNav = () => {
  const { state } = useAppContext()
  const inventoryEnabled = state.settings?.inventoryEnabled ?? true

  const links = useMemo(() => {
    return NAV_LINKS.filter((link) =>
      link.id === 'inventory' ? inventoryEnabled : true,
    )
  }, [inventoryEnabled])

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-slate-200 bg-white/95 py-2 shadow-inner backdrop-blur lg:hidden">
      {links.map((link) => (
        <NavLink
          key={link.id}
          to={link.path}
          className={({ isActive }) =>
            [
              'flex flex-col items-center gap-1 text-xs font-medium transition',
              isActive ? 'text-brand-600' : 'text-slate-500',
            ].join(' ')
          }
          aria-label={link.label}
        >
          {({ isActive }) => (
            <>
              <NavIcon
                id={link.id}
                className={`h-5 w-5 ${isActive ? 'text-brand-600' : 'text-slate-400'}`}
              />
              <span>{link.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

export default MobileNav
