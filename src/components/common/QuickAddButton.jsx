import { useState } from 'react'

const QUICK_ACTIONS = [
  { id: 'income', label: 'Money In', description: 'Record incoming cash' },
  { id: 'expense', label: 'Money Out', description: 'Track an expense' },
  { id: 'transfer', label: 'Transfer', description: 'Move money between accounts' },
  { id: 'work', label: 'Order / Job', description: 'Add a new work item' },
]

const QuickAddButton = () => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      {isOpen ? (
        <div className="w-64 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Quick actions</h3>
              <p className="text-xs text-slate-500">Full flow coming soon</p>
            </div>
            <button
              type="button"
              className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              onClick={() => setIsOpen(false)}
              aria-label="Close quick actions"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <ul className="space-y-2">
            {QUICK_ACTIONS.map((action) => (
              <li key={action.id}>
                <button
                  type="button"
                  className="w-full rounded-xl border border-dashed border-slate-300 px-3 py-2 text-left text-sm text-slate-500 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
                  onClick={() => {
                    // eslint-disable-next-line no-console
                    console.info(`Quick action "${action.id}" will open once form flows exist`)
                  }}
                  disabled
                >
                  <p className="font-medium text-slate-700">{action.label}</p>
                  <p className="text-xs text-slate-500">{action.description}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <button
        type="button"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-2xl font-semibold text-white shadow-lg transition hover:bg-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
        onClick={() => setIsOpen((state) => !state)}
        aria-label="Toggle quick add menu"
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  )
}

export default QuickAddButton
