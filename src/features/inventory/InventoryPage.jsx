import PageHeader from '@/components/common/PageHeader'

const InventoryPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Products, stock movements, and trader-only tools per SPEC v1."
      />
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Products tab</h3>
        <p className="text-sm text-slate-500">
          Filters (category, search, stock status) and table columns (Name, SKU, Category, Current stock, Cost, Selling, Value).
        </p>
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
          Placeholder list awaiting data + reducer wiring.
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Stock movements tab</h3>
        <p className="text-sm text-slate-500">
          Stock In / Out / Adjustment entries with date range filter, product filter, and type filter.
        </p>
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
          Timeline placeholder.
        </div>
      </section>
    </div>
  )
}

export default InventoryPage
