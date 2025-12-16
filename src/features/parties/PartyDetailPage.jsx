import PageHeader from '@/components/common/PageHeader'

const PartyDetailPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Party Detail"
        description="Running ledger, outstanding balances, overdue badge, and payment shortcuts."
      />
      <section className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-900">Profile</h3>
          <p className="mt-1 text-sm text-slate-500">
            Name, phone, email, notes, edit/delete options, and overdue badge per SPEC.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Balance summary</h3>
          <p className="mt-1 text-sm text-slate-500">
            Receivable vs payable, overdue amount, and record payment button.
          </p>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <p className="flex items-center justify-between">
              <span>Receivable</span> <span className="font-semibold text-emerald-600">₵ 0.00</span>
            </p>
            <p className="flex items-center justify-between">
              <span>Payable</span> <span className="font-semibold text-rose-600">₵ 0.00</span>
            </p>
          </div>
        </article>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Transactions / Work items tabs</h3>
        <p className="mt-1 text-sm text-slate-500">
          Tabbed tables will reuse the shared lists when those features are ready.
        </p>
      </section>
    </div>
  )
}

export default PartyDetailPage
