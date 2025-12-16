import { Link } from 'react-router-dom'

const NotFoundPage = () => {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">404</p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">
        The requested route is not defined in SPEC v1. Use the navigation links to get back on track.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
      >
        Go to Dashboard
      </Link>
    </div>
  )
}

export default NotFoundPage
