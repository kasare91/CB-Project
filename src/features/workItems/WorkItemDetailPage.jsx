import PageHeader from '@/components/common/PageHeader'

const WorkItemDetailPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Work Item Detail"
        description="Status actions, payment timeline, attachments, and notes."
      />
      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Status controls</h3>
          <p className="mt-1 text-sm text-slate-500">
            Mark In Progress / Ready / Delivered / Closed buttons per SPEC, with quick transitions.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {['New', 'In Progress', 'Ready', 'Delivered', 'Closed'].map((status) => (
              <span
                key={status}
                className="rounded-full border border-dashed border-slate-300 px-3 py-1 text-xs text-slate-500"
              >
                {status}
              </span>
            ))}
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Payment summary</h3>
          <p className="mt-1 text-sm text-slate-500">
            Paid vs outstanding, deposit handling, and record payment modal.
          </p>
          <div className="mt-4 grid gap-3 text-sm text-slate-600">
            <p className="flex items-center justify-between">
              <span>Total amount</span> <span>₵ 0.00</span>
            </p>
            <p className="flex items-center justify-between">
              <span>Paid</span> <span>₵ 0.00</span>
            </p>
            <p className="flex items-center justify-between">
              <span>Outstanding</span> <span>₵ 0.00</span>
            </p>
          </div>
        </article>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Timeline</h3>
        <p className="mt-1 text-sm text-slate-500">
          Payment history (transactions linked to this work item) will render here.
        </p>
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
          No payments recorded.
        </div>
      </section>
    </div>
  )
}

export default WorkItemDetailPage
