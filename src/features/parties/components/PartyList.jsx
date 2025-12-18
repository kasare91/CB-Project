import { formatCurrency } from '@/utils/currency'

const PartyList = ({ parties, onSelect, onEdit, emptyMessage }) => {
  if (!parties.length) {
    return (
      <div className="p-6 text-center text-sm text-slate-500">
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <ul className="divide-y divide-slate-100">
      {parties.map((party) => {
        const net = party.receivable - party.payable
        const netLabel =
          net > 0 ? `${formatCurrency(net)} owed` : net < 0 ? `${formatCurrency(Math.abs(net))} payable` : 'Settled'

        return (
          <li key={party.id} className="py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                className="w-full text-left"
                onClick={() => onSelect?.(party)}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-semibold text-slate-900">{party.name}</p>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    {party.type}
                  </span>
                  {party.overdue ? (
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                      Overdue
                    </span>
                  ) : null}
                </div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{netLabel}</p>
                <div className="mt-2 text-sm text-slate-600">
                  <p>{party.phone || 'No phone'}</p>
                  <p>{party.email || 'No email'}</p>
                </div>
              </button>
              <div className="flex items-center gap-3 text-sm">
                <div className="text-right text-xs uppercase tracking-[0.2em] text-slate-400">
                  <p className="font-semibold text-emerald-600">
                    {formatCurrency(party.receivable)}
                  </p>
                  <p className="font-semibold text-rose-600">
                    {formatCurrency(party.payable)}
                  </p>
                </div>
                <button
                  type="button"
                  className="rounded-full border border-slate-200 px-3 py-1 text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                  onClick={() => onEdit?.(party)}
                >
                  Edit
                </button>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default PartyList
