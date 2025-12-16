import PageHeader from '@/components/common/PageHeader'

const PartiesPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Parties"
        description="Customers, suppliers, balances, overdue status, and ledger views."
      />
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Tabs & filters</h3>
        <p className="text-sm text-slate-500">
          Customers / Suppliers / All tabs plus balance filters (Owes me, I owe, Overdue) will appear here.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600">
          {['Customers', 'Suppliers', 'All'].map((tab) => (
            <button
              key={tab}
              type="button"
              disabled
              className="rounded-full border border-slate-300 px-4 py-1 text-slate-400"
            >
              {tab}
            </button>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Party list</h3>
          <button
            type="button"
            className="rounded-full bg-brand-600 px-3 py-1 text-sm font-semibold text-white"
            disabled
          >
            + Add party
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Once party CRUD is wired, cards with names, phones, balances, and overdue badges will show up.
        </p>
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
          Empty state placeholder: &quot;No customers or suppliers yet&quot; with CTA.
        </div>
      </section>
    </div>
  )
}

export default PartiesPage
