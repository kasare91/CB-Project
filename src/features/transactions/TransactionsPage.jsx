import PageHeader from '@/components/common/PageHeader'

const TransactionsPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Money in/out/transfer board with filters, list, and detail modals."
      />
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Filters</h3>
        <p className="text-sm text-slate-500">
          Date range presets, type, category, party, account, and search will arrive with the CRUD flows.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {['Date range', 'Type', 'Category', 'Party', 'Account', 'Search'].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-dashed border-slate-300 p-3 text-sm text-slate-500"
            >
              {item} filter placeholder
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Transactions list</h3>
          <button
            type="button"
            className="rounded-full border border-slate-300 px-3 py-1 text-sm text-slate-600"
            disabled
          >
            + Add transaction
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Table (Date, Description, Category, Party, Account, Amount) will populate soon.
        </p>
        <div className="mt-4 min-h-[180px] rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
          Empty state placeholder per SPEC: &quot;No transactions yet&quot;.
        </div>
      </section>
    </div>
  )
}

export default TransactionsPage
