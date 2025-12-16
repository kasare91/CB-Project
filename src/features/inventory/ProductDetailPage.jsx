import PageHeader from '@/components/common/PageHeader'

const ProductDetailPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Detail"
        description="Stock snapshot, movement history, and stock in/out/adjust actions."
      />
      <section className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-900">Product basics</h3>
          <p className="mt-1 text-sm text-slate-500">
            Name, SKU, category, cost, selling price, reorder level, edit/delete controls.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Stock snapshot</h3>
          <div className="mt-2 space-y-2 text-sm text-slate-600">
            <p className="flex items-center justify-between">
              <span>Current stock</span> <span>0</span>
            </p>
            <p className="flex items-center justify-between">
              <span>Stock value</span> <span>₵ 0.00</span>
            </p>
          </div>
        </article>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Stock movement history</h3>
        <p className="mt-1 text-sm text-slate-500">Newest first, with filters mirroring the Stock Movements tab.</p>
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
          No stock moves recorded yet.
        </div>
      </section>
    </div>
  )
}

export default ProductDetailPage
