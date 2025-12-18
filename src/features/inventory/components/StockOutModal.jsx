import { useEffect, useMemo, useState } from 'react'
import { ACTIONS } from '@/app/constants'
import { useAppContext } from '@/app/AppProvider'
import { formatDateInput } from '@/utils/date'
import { useToast } from '@/components/common/ToastProvider'

const reasonOptions = [
  { id: 'sale', label: 'Sale' },
  { id: 'wastage', label: 'Wastage' },
  { id: 'damage', label: 'Damage' },
  { id: 'theft', label: 'Theft' },
  { id: 'other', label: 'Other' },
]

const StockOutModal = ({ isOpen, onClose, product }) => {
  const { state, dispatch } = useAppContext()
  const productOptions = state.products.filter((prod) => !prod.isDeleted)
  const workItemOptions = state.workItems.filter((item) => !item.isDeleted)
  const [form, setForm] = useState(buildDefaultForm(productOptions))
  const [error, setError] = useState('')
  const { showToast } = useToast()
  const productMap = useMemo(
    () =>
      state.products.reduce((acc, item) => {
        acc[item.id] = item
        return acc
      }, {}),
    [state.products],
  )

  useEffect(() => {
    if (!isOpen) return
    setForm(buildDefaultForm(productOptions, product))
    setError('')
  }, [isOpen, productOptions, product])

  if (!isOpen) return null

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationError = validateForm(form)
    if (validationError) {
      setError(validationError)
      return
    }

    const selectedProduct = productMap[form.productId]
    const currentStock = Number(selectedProduct?.currentStock || 0)
    const requestedQty = Number(form.quantity)

    if (!selectedProduct) {
      setError('Selected product could not be found.')
      return
    }

    if (requestedQty > currentStock) {
      setError(
        `Cannot remove ${requestedQty} units. Available stock for ${selectedProduct.name} is ${currentStock}.`,
      )
      return
    }

    const payload = {
      productId: form.productId,
      type: 'out',
      quantity: requestedQty,
      date: form.date,
      reason: form.reason,
      workItemId: form.workItemId || null,
      notes: form.notes.trim(),
    }

    dispatch({
      type: ACTIONS.ADD_STOCK_MOVE,
      payload,
    })
    showToast({ type: 'success', title: 'Stock out recorded' })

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
              Stock out
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              {product?.name || 'Remove stock'}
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
          Product
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.productId}
            onChange={(event) => setForm((current) => ({ ...current, productId: event.target.value }))}
          >
            <option value="">Select product</option>
            {productOptions.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Date
            <input
              type="date"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.date}
              onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Quantity
            <input
              type="number"
              min="1"
              step="1"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.quantity}
              onChange={(event) => setForm((current) => ({ ...current, quantity: event.target.value }))}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Reason
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.reason}
            onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))}
          >
            {reasonOptions.map((reason) => (
              <option key={reason.id} value={reason.id}>
                {reason.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Linked work item (optional)
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.workItemId}
            onChange={(event) => setForm((current) => ({ ...current, workItemId: event.target.value }))}
          >
            <option value="">No work item</option>
            {workItemOptions.map((workItem) => (
              <option key={workItem.id} value={workItem.id}>
                {workItem.number || workItem.description}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Notes
          <textarea
            rows={3}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.notes}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            placeholder="Optional notes"
          />
        </label>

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
            className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Remove stock
          </button>
        </div>
      </form>
    </div>
  )
}

const buildDefaultForm = (products = [], product) => ({
  productId: product?.id || products[0]?.id || '',
  date: formatDateInput(new Date()),
  quantity: '',
  reason: reasonOptions[0].id,
  workItemId: '',
  notes: '',
})

const validateForm = (form) => {
  if (!form.productId) return 'Select a product.'
  if (!form.date) return 'Date is required.'
  if (!form.quantity || Number(form.quantity) <= 0) return 'Quantity must be greater than 0.'
  return ''
}

export default StockOutModal
