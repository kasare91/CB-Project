import PageHeader from '@/components/common/PageHeader'

const DashboardPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="High level cards, overdue alerts, recent activity per SPEC v1."
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {['Today’s Money In', 'Today’s Money Out', 'Total Overdue', 'Active Work Items'].map(
          (label) => (
            <article
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {label === 'Active Work Items' ? '0' : '₵ 0.00'}
              </p>
              <p className="text-xs text-slate-400">Live data wiring arrives next milestone.</p>
            </article>
          ),
        )}
      </section>
      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Overdue alerts</h3>
          <p className="mt-1 text-sm text-slate-500">
            Placeholder list. Spec calls for top 5 parties/work items sorted by days overdue.
          </p>
          <ul className="mt-4 space-y-3 text-sm text-slate-500">
            <li>No overdue items yet.</li>
          </ul>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Recent transactions</h3>
          <p className="mt-1 text-sm text-slate-500">
            Last 10 records with quick drill-in will appear once the Transactions feature ships.
          </p>
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
            Hooking up to state after CRUD flows exist.
          </div>
        </article>
      </section>
    </div>
  )
}

export default DashboardPage
