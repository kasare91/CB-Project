import { useLocation } from 'react-router-dom'
import SidebarNav from './SidebarNav'
import MobileNav from './MobileNav'
import QuickAddButton from '../common/QuickAddButton'
import { NAV_LINKS } from '../navigation/navLinks'

const detailRoutes = [
  { match: /^\/parties\/.+/, title: 'Party Detail', description: 'Ledger, balances & actions' },
  { match: /^\/work-items\/.+/, title: 'Work Item Detail', description: 'Status, payments & notes' },
  { match: /^\/inventory\/products\/.+/, title: 'Product Detail', description: 'Stock & pricing overview' },
]

const AppLayout = ({ children }) => {
  const location = useLocation()
  const { title, description } = resolvePageMeta(location.pathname)

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen">
        <SidebarNav />
        <div className="flex min-h-screen flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">SmallBiz Ledger</p>
                <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
                <p className="text-sm text-slate-500">{description}</p>
              </div>
              <div className="text-xs text-slate-500">
                <p>LocalStorage key: <code className="font-mono text-slate-700">mbcash_v1</code></p>
                <p>Template: responsive shell scaffolding</p>
              </div>
            </div>
          </header>
          <main className="flex-1 px-4 pb-28 pt-6 sm:px-8">{children}</main>
        </div>
      </div>
      <QuickAddButton />
      <MobileNav />
    </div>
  )
}

const resolvePageMeta = (pathname) => {
  const exactMatch = NAV_LINKS.find((link) => link.path === pathname)
  if (exactMatch) {
    return { title: exactMatch.label, description: exactMatch.description }
  }

  const detailMatch = detailRoutes.find((route) => route.match.test(pathname))
  if (detailMatch) {
    return { title: detailMatch.title, description: detailMatch.description }
  }

  return {
    title: 'SmallBiz Ledger',
    description: 'Spec workspace',
  }
}

export default AppLayout
