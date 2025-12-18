import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import { ACTIONS } from '@/app/constants'
import { formatCurrency } from '@/utils/currency'
import ProductModal from './components/ProductModal'
import StockMovementsTable from './components/StockMovementsTable'
import StockInModal from './components/StockInModal'
import StockOutModal from './components/StockOutModal'
import StockAdjustmentModal from './components/StockAdjustmentModal'
import { useToast } from '@/components/common/ToastProvider'

const ProductDetailPage = () => {
  const { productId } = useParams()
  const navigate = useNavigate()
  const { state, dispatch } = useAppContext()
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [stockInModalOpen, setStockInModalOpen] = useState(false)
  const [stockOutModalOpen, setStockOutModalOpen] = useState(false)
  const [stockAdjustModalOpen, setStockAdjustModalOpen] = useState(false)
  const { showToast } = useToast()

  const product = state.products.find((item) => item.id === productId && !item.isDeleted)

  const productMoves = useMemo(() => {
    if (!product) return []
    return state.stockMoves
      .filter((move) => move.productId === product.id)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  }, [product, state.stockMoves])

  const productsMap = useMemo(() => mapById(state.products), [state.products])

  if (!product) {
    return (
      <div className="space-y-6">
        <PageHeader title="Product not found" description="This product may have been deleted." />
        <button
          type="button"
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          onClick={() => navigate('/inventory')}
        >
          Back to inventory
        </button>
      </div>
    )
  }

  const categoryName =
    state.categories.find((category) => category.id === product.categoryId)?.name || 'Uncategorized'
  const stockValue = formatCurrency(Number(product.costPrice || 0) * Number(product.currentStock || 0))
  const canDelete = Number(product.currentStock || 0) === 0 && productMoves.length === 0

  const handleDelete = () => {
    if (!canDelete) {
      window.alert('Delete is allowed only when the product has zero stock and no movement history.')
      return
    }
    if (!window.confirm('Delete this product? This cannot be undone.')) {
      return
    }
    dispatch({ type: ACTIONS.DELETE_PRODUCT, payload: product.id })
    showToast({ type: 'success', title: 'Product deleted' })
    navigate('/inventory')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.name}
        description={`${categoryName} • SKU: ${product.sku || 'N/A'}`}
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              onClick={() => setProductModalOpen(true)}
            >
              Edit
            </button>
            <button
              type="button"
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                canDelete
                  ? 'border-rose-200 text-rose-600 hover:border-rose-300'
                  : 'border-slate-200 text-slate-400'
              }`}
              onClick={handleDelete}
              disabled={!canDelete}
            >
              Delete
            </button>
          </div>
        }
      />

      <section className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-900">Product basics</h3>
          <dl className="mt-4 grid gap-4 text-sm text-slate-600 md:grid-cols-2">
            <DetailItem label="Cost price">{formatCurrency(product.costPrice)}</DetailItem>
            <DetailItem label="Selling price">{formatCurrency(product.sellingPrice)}</DetailItem>
            <DetailItem label="Reorder level">{product.reorderLevel || 0}</DetailItem>
            <DetailItem label="SKU">{product.sku || 'Not set'}</DetailItem>
          </dl>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Stock snapshot</h3>
          <div className="mt-2 space-y-2 text-sm text-slate-600">
            <p className="flex items-center justify-between">
              <span>Current stock</span> <span>{product.currentStock ?? 0}</span>
            </p>
            <p className="flex items-center justify-between">
              <span>Stock value</span> <span>{stockValue}</span>
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              onClick={() => setStockInModalOpen(true)}
            >
              Stock in
            </button>
            <button
              type="button"
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              onClick={() => setStockOutModalOpen(true)}
            >
              Stock out
            </button>
            <button
              type="button"
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              onClick={() => setStockAdjustModalOpen(true)}
            >
              Adjust
            </button>
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">Stock movement history</h3>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
            {productMoves.length} entries
          </p>
        </div>
        <div className="p-5">
          <StockMovementsTable
            moves={productMoves}
            productsMap={productsMap}
            onDelete={(move) => deleteMove(dispatch, move, showToast)}
            emptyMessage="No stock moves recorded yet."
          />
        </div>
      </section>

      {productModalOpen ? (
        <ProductModal isOpen={productModalOpen} onClose={() => setProductModalOpen(false)} product={product} />
      ) : null}

      {stockInModalOpen ? (
        <StockInModal
          isOpen={stockInModalOpen}
          onClose={() => setStockInModalOpen(false)}
          product={product}
        />
      ) : null}

      {stockOutModalOpen ? (
        <StockOutModal
          isOpen={stockOutModalOpen}
          onClose={() => setStockOutModalOpen(false)}
          product={product}
        />
      ) : null}

      {stockAdjustModalOpen ? (
        <StockAdjustmentModal
          isOpen={stockAdjustModalOpen}
          onClose={() => setStockAdjustModalOpen(false)}
          product={product}
        />
      ) : null}
    </div>
  )
}

const DetailItem = ({ label, children }) => (
  <div>
    <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{label}</p>
    <p className="mt-1 text-sm text-slate-700">{children}</p>
  </div>
)

const mapById = (items = []) => {
  return items.reduce((acc, item) => {
    acc[item.id] = item
    return acc
  }, {})
}

const deleteMove = (dispatch, move, showToast) => {
  if (!window.confirm('Delete this stock movement?')) {
    return
  }
  dispatch({ type: ACTIONS.DELETE_STOCK_MOVE, payload: move.id })
  showToast({ type: 'success', title: 'Stock movement deleted' })
}

export default ProductDetailPage
