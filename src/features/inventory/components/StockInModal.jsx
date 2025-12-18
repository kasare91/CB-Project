import { useEffect, useMemo, useState } from 'react'
import { ACTIONS } from '@/app/constants'
import { useAppContext } from '@/app/AppProvider'
import { formatDateInput } from '@/utils/date'
import { generateId } from '@/utils/ids'
import { useToast } from '@/components/common/ToastProvider'

const StockInModal = ({ isOpen, onClose, product }) => {
  const { state, dispatch } = useAppContext()
  const availableProducts = state.products.filter((prod) => !prod.isDeleted)
  const partyOptions = state.parties.filter((party) => !party.isDeleted)
  const [form, setForm] = useState(buildDefaultForm(availableProducts))
  const [error, setError] = useState('')
  const { showToast } = useToast()

  const expenseCategories = useMemo(
    () => state.categories.filter((category) => category.type === 'expense'),
    [state.categories],
  )

  useEffect(() => {
    if (!isOpen) return
    setForm(buildDefaultForm(availableProducts, product, expenseCategories, state.accounts))
    setError('')
  }, [isOpen, availableProducts, product, expenseCategories, state.accounts])

  if (!isOpen) return null

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationError = validateForm(form, expenseCategories.length > 0)
    if (validationError) {
      setError(validationError)
      return
    }
    const quantity = Number(form.quantity)
    const costPrice = roundCurrency(form.costPrice)
    const amount = roundCurrency(quantity * costPrice)

    const transactionId = form.paid ? generateId() : null

    const movePayload = {
      productId: form.productId,
      type: 'in',
      quantity,
      date: form.date,
      costPrice,
      partyId: form.partyId || null,
      notes: form.notes.trim(),
      transactionId,
    }

    dispatch({
      type: ACTIONS.ADD_STOCK_MOVE,
      payload: movePayload,
    })

    if (costPrice && form.productId) {
      dispatch({
        type: ACTIONS.UPDATE_PRODUCT,
        payload: {
          id: form.productId,
          costPrice,
        },
      })
    }

    if (form.paid && amount > 0) {
      const transactionPayload = {
        id: transactionId,
        type: 'expense',
        date: form.date,
        description: `Stock purchase - ${getProductName(state.products, form.productId)}`,
        amount,
        categoryId: form.categoryId || null,
        partyId: form.partyId || null,
        accountId: form.accountId,
        paidAmount: amount,
        dueDate: null,
        notes: form.notes.trim(),
        attachments: [],
        workItemId: null,
      }
      dispatch({
        type: ACTIONS.ADD_TRANSACTION,
        payload: [transactionPayload],
      })
    }

    showToast({ type: 'success', title: 'Stock in recorded' })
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
              Stock in
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              {product?.name || 'Add stock'}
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
            {availableProducts.map((prod) => (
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
          Cost price per unit
          <input
            type="number"
            min="0"
            step="0.01"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.costPrice}
            onChange={(event) => setForm((current) => ({ ...current, costPrice: event.target.value }))}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Supplier (optional)
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.partyId}
            onChange={(event) => setForm((current) => ({ ...current, partyId: event.target.value }))}
          >
            <option value="">No supplier</option>
            {partyOptions.map((party) => (
              <option key={party.id} value={party.id}>
                {party.name}
              </option>
            ))}
          </select>
        </label>

        <div className="rounded-xl border border-slate-200 p-4">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <input
              type="checkbox"
              className="rounded border-slate-300 text-brand-600 focus:ring-brand-200"
              checked={form.paid}
              onChange={(event) =>
                setForm((current) => ({ ...current, paid: event.target.checked }))
              }
            />
            Mark as paid
          </label>
          {form.paid ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Account
                <select
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  value={form.accountId}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, accountId: event.target.value }))
                  }
                >
                  <option value="">Select account</option>
                  {state.accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Expense category
                <select
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  value={form.categoryId}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, categoryId: event.target.value }))
                  }
                >
                  <option value="">Select category</option>
                  {expenseCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : null}
        </div>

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
            className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
          >
            Add stock
          </button>
        </div>
      </form>
    </div>
  )
}

const buildDefaultForm = (products = [], product, categories = [], accounts = []) => ({
  productId: product?.id || products[0]?.id || '',
  date: formatDateInput(new Date()),
  quantity: '',
  costPrice: product?.costPrice?.toString() || '',
  partyId: '',
  paid: true,
  accountId: accounts[0]?.id || '',
  categoryId: categories[0]?.id || '',
  notes: '',
})

const validateForm = (form, hasExpenseCategory) => {
  if (!form.productId) return 'Select a product.'
  if (!form.date) return 'Date is required.'
  if (!form.quantity || Number(form.quantity) <= 0) return 'Quantity must be greater than 0.'
  if (!form.costPrice || Number(form.costPrice) <= 0) return 'Cost price must be greater than 0.'
  if (form.paid && !form.accountId) return 'Select an account for the payment.'
  if (form.paid && hasExpenseCategory && !form.categoryId) return 'Select an expense category.'
  return ''
}

const roundCurrency = (value) => Math.round(Number(value || 0) * 100) / 100

const getProductName = (products, id) => products.find((prod) => prod.id === id)?.name || 'Product'

export default StockInModal
