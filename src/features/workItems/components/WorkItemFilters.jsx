const statusOptions = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'new', label: 'New' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'ready', label: 'Ready' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'closed', label: 'Closed' },
]

const paymentStatusOptions = [
  { id: 'all', label: 'All payment states' },
  { id: 'pending', label: 'Pending' },
  { id: 'partial', label: 'Partial' },
  { id: 'paid', label: 'Paid' },
  { id: 'overdue', label: 'Overdue' },
]

const WorkItemFilters = ({
  filters,
  onChange,
  onReset,
  parties,
  statusCounts = {},
  paymentStatusCounts = {},
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {statusOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
              filters.status === option.id
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
            onClick={() => onChange({ status: option.id })}
          >
            {option.label}
            {typeof statusCounts[option.id] === 'number' ? ` (${statusCounts[option.id]})` : ''}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Payment status
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={filters.paymentStatus}
            onChange={(event) =>
              onChange({
                paymentStatus: event.target.value,
              })
            }
          >
            {paymentStatusOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
                {typeof paymentStatusCounts[option.id] === 'number'
                  ? ` (${paymentStatusCounts[option.id]})`
                  : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Party
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={filters.partyId}
            onChange={(event) => onChange({ partyId: event.target.value })}
          >
            <option value="all">All parties</option>
            {parties.map((party) => (
              <option key={party.id} value={party.id}>
                {party.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Start date
          <input
            type="date"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={filters.startDate}
            onChange={(event) => onChange({ startDate: event.target.value })}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          End date
          <input
            type="date"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={filters.endDate}
            onChange={(event) => onChange({ endDate: event.target.value })}
          />
        </label>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
          onClick={onReset}
        >
          Reset filters
        </button>
      </div>
    </div>
  )
}

export default WorkItemFilters
