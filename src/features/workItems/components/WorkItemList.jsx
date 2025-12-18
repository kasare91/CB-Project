import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'

const WorkItemList = ({ workItems, onSelect, onEdit, emptyMessage }) => {
  if (!workItems.length) {
    return (
      <div className="p-6 text-center text-sm text-slate-500">
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <ul className="divide-y divide-slate-100">
      {workItems.map((workItem) => {
        const { paymentStatus, paidAmount, outstanding } = workItem.paymentSummary
        return (
          <li key={workItem.id} className="py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                className="text-left"
                onClick={() => onSelect?.(workItem)}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900">
                    {workItem.number || 'Work item'} · {workItem.description}
                  </p>
                  <Badge tone="neutral">{formatStatus(workItem.status)}</Badge>
                  <Badge tone={paymentStatusTone(paymentStatus)}>{paymentStatus}</Badge>
                </div>
                <p className="text-xs text-slate-500">
                  {workItem.partyName || 'No party'} • Due{' '}
                  {workItem.dueDate ? formatDate(workItem.dueDate) : 'No due date'}
                </p>
                <div className="mt-2 flex flex-wrap gap-4 text-sm">
                  <span className="text-slate-600">
                    Total <span className="font-semibold">{formatCurrency(workItem.totalAmount)}</span>
                  </span>
                  <span className="text-emerald-600">
                    Paid <span className="font-semibold">{formatCurrency(paidAmount)}</span>
                  </span>
                  <span className="text-rose-600">
                    Outstanding <span className="font-semibold">{formatCurrency(outstanding)}</span>
                  </span>
                </div>
              </button>
              <button
                type="button"
                className="self-start rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                onClick={() => onEdit?.(workItem)}
              >
                Edit
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

const Badge = ({ children, tone }) => (
  <span
    className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.2em] ${
      tone === 'positive'
        ? 'bg-emerald-100 text-emerald-700'
        : tone === 'negative'
          ? 'bg-rose-100 text-rose-700'
          : 'bg-slate-100 text-slate-600'
    }`}
  >
    {children}
  </span>
)

const formatStatus = (status = '') => status.replace(/_/g, ' ')

const paymentStatusTone = (status) => {
  if (status === 'paid') return 'positive'
  if (status === 'overdue') return 'negative'
  return 'neutral'
}

export default WorkItemList
