const typeOptions = [
  { id: 'customers', label: 'Customers' },
  { id: 'suppliers', label: 'Suppliers' },
  { id: 'all', label: 'All' },
]

const balanceOptions = [
  { id: 'all', label: 'All balances' },
  { id: 'receivable', label: 'Owes me' },
  { id: 'payable', label: 'I owe' },
  { id: 'overdue', label: 'Overdue' },
]

const PartyFilters = ({ filters, onChange, onReset, typeCounts = {} }) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {typeOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`rounded-full border px-4 py-1 text-sm font-medium transition ${
              filters.type === option.id
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
            onClick={() => onChange({ type: option.id })}
          >
            {option.label}
            {typeof typeCounts[option.id] === 'number' ? ` (${typeCounts[option.id]})` : ''}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Balance filter
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={filters.balance}
            onChange={(event) => onChange({ balance: event.target.value })}
          >
            {balanceOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Search
          <input
            type="search"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            placeholder="Name, phone, email"
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
          />
        </label>

        <div className="flex items-end">
          <button
            type="button"
            className="w-full rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
            onClick={onReset}
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}

export default PartyFilters
