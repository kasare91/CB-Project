import { formatCurrency } from '@/utils/currency'

const ProductTable = ({ products, onSelect, onEdit, emptyMessage }) => {
  if (!products.length) {
    return (
      <div className="p-6 text-center text-sm text-slate-500">
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">SKU</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3 text-right">Cost</th>
            <th className="px-4 py-3 text-right">Selling</th>
            <th className="px-4 py-3 text-right">Stock</th>
            <th className="px-4 py-3 text-right">Value</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white text-sm text-slate-600">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-brand-50/40">
              <td className="px-4 py-3 font-semibold text-slate-900">
                <button type="button" onClick={() => onSelect?.(product)}>
                  {product.name}
                </button>
                {product.lowStock ? (
                  <span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                    Low stock
                  </span>
                ) : null}
              </td>
              <td className="px-4 py-3">{product.sku || '—'}</td>
              <td className="px-4 py-3">{product.categoryName || '—'}</td>
              <td className="px-4 py-3 text-right">{formatCurrency(product.costPrice)}</td>
              <td className="px-4 py-3 text-right">{formatCurrency(product.sellingPrice)}</td>
              <td className="px-4 py-3 text-right">{product.currentStock ?? 0}</td>
              <td className="px-4 py-3 text-right">{formatCurrency(product.stockValue)}</td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                  onClick={() => onEdit?.(product)}
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ProductTable
