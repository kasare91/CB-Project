import PageHeader from '@/components/common/PageHeader'

const WorkItemsPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Work Items"
        description="Orders / jobs with statuses, payment states, due dates, and outstanding balances."
      />
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Filters</h3>
        <p className="text-sm text-slate-500">
          Status, payment status, party, and date range controls to follow the spec.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {['All', 'New', 'In Progress', 'Ready', 'Delivered', 'Closed'].map((status) => (
            <button
              key={status}
              type="button"
              className="rounded-full border border-slate-300 px-3 py-1 text-xs text-slate-500"
              disabled
            >
              {status}
            </button>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Orders / Jobs</h3>
          <button
            type="button"
            className="rounded-full bg-brand-600 px-3 py-1 text-sm font-semibold text-white"
            disabled
          >
            + New order/job
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Cards will show ID, party, description, status badge, payment badge, due date, total, paid, and outstanding.
        </p>
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
          Placeholder list awaiting reducer + forms.
        </div>
      </section>
    </div>
  )
}

export default WorkItemsPage
