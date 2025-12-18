import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import { ACTIONS } from '@/app/constants'
import { useToast } from '@/components/common/ToastProvider'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import ProductModal from './components/ProductModal'
import ProductTable from './components/ProductTable'
import StockMovementsTable from './components/StockMovementsTable'
import StockInModal from './components/StockInModal'
import StockOutModal from './components/StockOutModal'
import StockAdjustmentModal from './components/StockAdjustmentModal'

const defaultProductFilters = {
  search: '',
  categoryId: 'all',
  stockStatus: 'all',
}

const defaultMoveFilters = {
  type: 'all',
  productId: 'all',
  startDate: '',
  endDate: '',
}

const InventoryPage = () => {
  const { state, dispatch } = useAppContext()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [productFilters, setProductFilters] = useState(defaultProductFilters)
  const [productSearchInput, setProductSearchInput] = useState(defaultProductFilters.search)
  const [moveFilters, setMoveFilters] = useState(defaultMoveFilters)
  const [productModal, setProductModal] = useState({ open: false, product: null })
  const [stockInModal, setStockInModal] = useState({ open: false, product: null })
  const [stockOutModal, setStockOutModal] = useState({ open: false, product: null })
  const [stockAdjustModal, setStockAdjustModal] = useState({ open: false, product: null })

  const activeProducts = useMemo(
    () => state.products.filter((product) => !product.isDeleted),
    [state.products],
  )

  const productsWithDerived = useMemo(
    () =>
      activeProducts.map((product) => {
        const cost = Number(product.costPrice || 0)
        const qty = Number(product.currentStock || 0)
        const stockValue = roundCurrency(cost * qty)
        const categoryName =
          state.categories.find((category) => category.id === product.categoryId)?.name || ''
        const lowStock =
          Number(product.reorderLevel || 0) > 0 &&
          Number(product.currentStock || 0) <= Number(product.reorderLevel)
        return {
          ...product,
          stockValue,
          categoryName,
          lowStock,
        }
      }),
    [activeProducts, state.categories],
  )

  const filteredProducts = useMemo(
    () => filterProducts(productsWithDerived, productFilters),
    [productsWithDerived, productFilters],
  )

  const productsMap = useMemo(() => mapById(activeProducts), [activeProducts])

  const filteredMoves = useMemo(
    () => filterStockMoves(state.stockMoves, moveFilters),
    [state.stockMoves, moveFilters],
  )

  const debouncedProductSearch = useDebouncedValue(productSearchInput, 300)

  useEffect(() => {
    setProductSearchInput(productFilters.search)
  }, [productFilters.search])

  useEffect(() => {
    if (debouncedProductSearch === productFilters.search) return
    setProductFilters((prev) => ({ ...prev, search: debouncedProductSearch }))
  }, [debouncedProductSearch, productFilters.search])

  const deleteStockMove = (move) => {
    if (!window.confirm('Delete this stock movement? This cannot be undone.')) {
      return
    }
    dispatch({ type: ACTIONS.DELETE_STOCK_MOVE, payload: move.id })
    showToast({ type: 'success', title: 'Stock movement deleted' })
  }

  if (!state.settings.inventoryEnabled) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Inventory"
          description="Enable the Trader template to access inventory features."
        />
        <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500">
          Inventory tools are hidden because the current template disables stock tracking. Switch to the
          Trader template from Settings → Business info.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Products, stock movements, and trader-only tools per SPEC v1."
        actions={
          <button
            type="button"
            className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
            onClick={() => setProductModal({ open: true, product: null })}
          >
            + Add product
          </button>
        }
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap gap-4">
          <input
            type="search"
            placeholder="Search product..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 md:w-auto"
            value={productSearchInput}
            onChange={(event) => setProductSearchInput(event.target.value)}
          />
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={productFilters.categoryId}
            onChange={(event) =>
              setProductFilters((prev) => ({ ...prev, categoryId: event.target.value }))
            }
          >
            <option value="all">All categories</option>
            {state.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={productFilters.stockStatus}
            onChange={(event) =>
              setProductFilters((prev) => ({ ...prev, stockStatus: event.target.value }))
            }
          >
            <option value="all">All stock states</option>
            <option value="in_stock">In stock</option>
            <option value="low_stock">Low stock</option>
            <option value="out_of_stock">Out of stock</option>
          </select>
          <button
            type="button"
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
            onClick={() => setProductFilters(defaultProductFilters)}
          >
            Reset filters
          </button>
        </div>
        <div className="mt-4">
          <ProductTable
            products={filteredProducts}
            onSelect={(product) => navigate(`/inventory/products/${product.id}`)}
            onEdit={(product) => setProductModal({ open: true, product })}
            emptyMessage="No products yet. Add your first product to start tracking stock."
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap gap-2">
            <select
              className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={moveFilters.type}
              onChange={(event) =>
                setMoveFilters((prev) => ({ ...prev, type: event.target.value }))
              }
            >
              <option value="all">All moves</option>
              <option value="in">Stock in</option>
              <option value="out">Stock out</option>
              <option value="adjustment">Adjustments</option>
            </select>
            <select
              className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={moveFilters.productId}
              onChange={(event) =>
                setMoveFilters((prev) => ({ ...prev, productId: event.target.value }))
              }
            >
              <option value="all">All products</option>
              {activeProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={moveFilters.startDate}
              onChange={(event) =>
                setMoveFilters((prev) => ({ ...prev, startDate: event.target.value }))
              }
            />
            <input
              type="date"
              className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={moveFilters.endDate}
              onChange={(event) =>
                setMoveFilters((prev) => ({ ...prev, endDate: event.target.value }))
              }
            />
            <button
              type="button"
              className="rounded-full border border-slate-200 px-4 py-1 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              onClick={() => setMoveFilters(defaultMoveFilters)}
            >
              Reset
            </button>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-full border border-slate-200 px-4 py-1 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              onClick={() => setStockInModal({ open: true, product: null })}
            >
              Stock in
            </button>
            <button
              type="button"
              className="rounded-full border border-slate-200 px-4 py-1 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              onClick={() => setStockOutModal({ open: true, product: null })}
            >
              Stock out
            </button>
            <button
              type="button"
              className="rounded-full border border-slate-200 px-4 py-1 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              onClick={() => setStockAdjustModal({ open: true, product: null })}
            >
              Adjust
            </button>
          </div>
        </div>
        <div className="mt-4">
          <StockMovementsTable
            moves={filteredMoves}
            productsMap={productsMap}
            onDelete={deleteStockMove}
            emptyMessage="No stock movements recorded yet."
          />
        </div>
      </section>

      {productModal.open ? (
        <ProductModal
          isOpen={productModal.open}
          onClose={() => setProductModal({ open: false, product: null })}
          product={productModal.product}
        />
      ) : null}

      {stockInModal.open ? (
        <StockInModal
          isOpen={stockInModal.open}
          onClose={() => setStockInModal({ open: false, product: null })}
          product={stockInModal.product}
        />
      ) : null}

      {stockOutModal.open ? (
        <StockOutModal
          isOpen={stockOutModal.open}
          onClose={() => setStockOutModal({ open: false, product: null })}
          product={stockOutModal.product}
        />
      ) : null}

      {stockAdjustModal.open ? (
        <StockAdjustmentModal
          isOpen={stockAdjustModal.open}
          onClose={() => setStockAdjustModal({ open: false, product: null })}
          product={stockAdjustModal.product}
        />
      ) : null}
    </div>
  )
}

const filterProducts = (products, filters) => {
  return products.filter((product) => {
    if (filters.categoryId !== 'all' && product.categoryId !== filters.categoryId) {
      return false
    }
    if (filters.stockStatus === 'in_stock' && Number(product.currentStock || 0) <= 0) {
      return false
    }
    if (filters.stockStatus === 'low_stock' && !product.lowStock) {
      return false
    }
    if (filters.stockStatus === 'out_of_stock' && Number(product.currentStock || 0) !== 0) {
      return false
    }
    if (filters.search) {
      const haystack = `${product.name} ${product.sku || ''}`.toLowerCase()
      if (!haystack.includes(filters.search.toLowerCase())) {
        return false
      }
    }
    return true
  })
}

const filterStockMoves = (moves, filters) => {
  return moves
    .filter((move) => {
      if (filters.type !== 'all' && move.type !== filters.type) {
        return false
      }
      if (filters.productId !== 'all' && move.productId !== filters.productId) {
        return false
      }
      if (filters.startDate && !isOnOrAfter(move.date, filters.startDate)) {
        return false
      }
      if (filters.endDate && !isOnOrBefore(move.date, filters.endDate)) {
        return false
      }
      return true
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
}

const mapById = (items = []) => {
  return items.reduce((acc, item) => {
    acc[item.id] = item
    return acc
  }, {})
}

const roundCurrency = (value) => Math.round(Number(value || 0) * 100) / 100

const isOnOrAfter = (value, comparator) => {
  if (!value) return false
  const valueDate = new Date(value)
  const comparatorDate = new Date(comparator)
  if (Number.isNaN(valueDate.getTime()) || Number.isNaN(comparatorDate.getTime())) {
    return false
  }
  return valueDate >= comparatorDate
}

const isOnOrBefore = (value, comparator) => {
  if (!value) return false
  const valueDate = new Date(value)
  const comparatorDate = new Date(comparator)
  if (Number.isNaN(valueDate.getTime()) || Number.isNaN(comparatorDate.getTime())) {
    return false
  }
  return valueDate <= comparatorDate
}

export default InventoryPage
