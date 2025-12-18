import { useEffect, useState } from 'react'
import { ACTIONS } from '@/app/constants'
import { useAppContext } from '@/app/AppProvider'
import { useToast } from '@/components/common/ToastProvider'

const ProductModal = ({ isOpen, onClose, product }) => {
  const { state, dispatch } = useAppContext()
  const [form, setForm] = useState(buildDefaultForm(state.categories))
  const [error, setError] = useState('')
  const { showToast } = useToast()

  const isEdit = Boolean(product)

  useEffect(() => {
    if (!isOpen) return
    if (product) {
      setForm({
        name: product.name || '',
        sku: product.sku || '',
        categoryId: product.categoryId || '',
        costPrice: product.costPrice?.toString() || '',
        sellingPrice: product.sellingPrice?.toString() || '',
        reorderLevel: product.reorderLevel?.toString() || '',
        initialStock: '',
      })
    } else {
      setForm(buildDefaultForm(state.categories))
    }
    setError('')
  }, [isOpen, product, state.categories])

  if (!isOpen) {
    return null
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationError = validateForm(form)
    if (validationError) {
      setError(validationError)
      return
    }

    const payload = {
      id: product?.id,
      name: form.name.trim(),
      sku: form.sku.trim() || '',
      categoryId: form.categoryId || null,
      costPrice: roundNumber(form.costPrice),
      sellingPrice: roundNumber(form.sellingPrice),
      reorderLevel: Number(form.reorderLevel || 0),
      currentStock: product?.currentStock ?? Number(form.initialStock || 0),
    }

    dispatch({
      type: product ? ACTIONS.UPDATE_PRODUCT : ACTIONS.ADD_PRODUCT,
      payload,
    })
    showToast({
      type: 'success',
      title: product ? 'Product updated' : 'Product added',
    })

    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6">
      <form
        className="w-full max-w-xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
              {isEdit ? 'Edit product' : 'Add product'}
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              {isEdit ? product.name : 'Inventory item'}
            </h2>
          </div>
          <button
            type="button"
            className="text-slate-400 transition hover:text-slate-600"
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Name
          <input
            type="text"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            placeholder="Product name"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            SKU
            <input
              type="text"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.sku}
              onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))}
              placeholder="SKU-123"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Category
            <select
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.categoryId}
              onChange={(event) =>
                setForm((current) => ({ ...current, categoryId: event.target.value }))
              }
            >
              <option value="">No category</option>
              {state.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Cost price
            <input
              type="number"
              min="0"
              step="0.01"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.costPrice}
              onChange={(event) =>
                setForm((current) => ({ ...current, costPrice: event.target.value }))
              }
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Selling price
            <input
              type="number"
              min="0"
              step="0.01"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.sellingPrice}
              onChange={(event) =>
                setForm((current) => ({ ...current, sellingPrice: event.target.value }))
              }
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Reorder level
          <input
            type="number"
            min="0"
            step="1"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.reorderLevel}
            onChange={(event) =>
              setForm((current) => ({ ...current, reorderLevel: event.target.value }))
            }
          />
        </label>

        {!isEdit ? (
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Initial stock
            <input
              type="number"
              min="0"
              step="1"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.initialStock}
              onChange={(event) =>
                setForm((current) => ({ ...current, initialStock: event.target.value }))
              }
              placeholder="0"
            />
          </label>
        ) : (
          <p className="rounded-xl border border-dashed border-slate-300 p-3 text-xs text-slate-500">
            Current stock: <span className="font-semibold text-slate-900">{product.currentStock}</span>.
            Manage stock changes via Stock In/Out/Adjust actions.
          </p>
        )}

        {error ? <p className="text-sm text-rose-600">{error}</p> : null}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
          >
            {isEdit ? 'Save changes' : 'Add product'}
          </button>
        </div>
      </form>
    </div>
  )
}

const buildDefaultForm = () => ({
  name: '',
  sku: '',
  categoryId: '',
  costPrice: '',
  sellingPrice: '',
  reorderLevel: '',
  initialStock: '',
})

const validateForm = (form) => {
  if (!form.name.trim()) return 'Name is required.'
  if (!form.costPrice || Number(form.costPrice) <= 0) return 'Cost price must be greater than 0.'
  if (!form.sellingPrice || Number(form.sellingPrice) <= 0)
    return 'Selling price must be greater than 0.'
  return ''
}

const roundNumber = (value) => Math.round(Number(value || 0) * 100) / 100

export default ProductModal
