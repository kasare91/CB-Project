import PageHeader from '@/components/common/PageHeader'

const ReportsPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Monthly summary cards, breakdowns, top customers/products, account balances, and exports."
      />
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Date range</h3>
        <p className="text-sm text-slate-500">
          Default to current month with presets (Today, This Week, This Month, Last Month, Custom).
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
          {['Today', 'This Week', 'This Month', 'Last Month', 'Custom'].map((label) => (
            <span
              key={label}
              className="rounded-full border border-dashed border-slate-300 px-3 py-1"
            >
              {label}
            </span>
          ))}
        </div>
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Summary cards</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {['Total Money In', 'Total Money Out', 'Net Profit', 'Outstanding Receivables', 'Outstanding Payables'].map(
              (item) => (
                <li key={item} className="flex items-center justify-between rounded-xl border border-dashed border-slate-300 px-4 py-2">
                  <span>{item}</span>
                  <span>₵ 0.00</span>
                </li>
              ),
            )}
          </ul>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Export buttons</h3>
          <p className="mt-1 text-sm text-slate-500">
            CSV downloads (Transactions, Parties, Work Items, Inventory) and JSON backup will be wired here.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {['Transactions CSV', 'Parties CSV', 'Work Items CSV', 'Inventory CSV', 'Full Backup JSON'].map(
              (label) => (
                <button
                  key={label}
                  type="button"
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-600"
                  disabled
                >
                  {label}
                </button>
              ),
            )}
          </div>
        </article>
      </section>
    </div>
  )
}

export default ReportsPage
