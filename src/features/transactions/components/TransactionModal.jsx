import { useEffect, useMemo, useState } from 'react'
import { ACTIONS } from '@/app/constants'
import { useAppContext } from '@/app/AppProvider'
import { formatDateInput } from '@/utils/date'
import { generateId } from '@/utils/ids'

const typeOptions = [
  { id: 'income', label: 'Money In' },
  { id: 'expense', label: 'Money Out' },
  { id: 'transfer', label: 'Transfer' },
]

const TransactionModal = ({ isOpen, mode, context, onClose }) => {
  const { state, dispatch } = useAppContext()
  const [form, setForm] = useState(() => buildDefaultForm(state))
  const [error, setError] = useState('')

  const isEdit = mode === 'edit'

  const incomeCategories = useMemo(
    () => state.categories.filter((category) => category.type === 'income'),
    [state.categories],
  )
  const expenseCategories = useMemo(
    () => state.categories.filter((category) => category.type === 'expense'),
    [state.categories],
  )

  useEffect(() => {
    if (isOpen) {
      setForm(buildFormFromContext(state, context))
      setError('')
    }
  }, [isOpen, context, state])

  const handleTypeChange = (nextType) => {
    if (isEdit) return
    setForm((current) => {
      const base = { ...current, type: nextType }
      if (nextType === 'income' && !incomeCategories.some((c) => c.id === base.categoryId)) {
        base.categoryId = incomeCategories[0]?.id || ''
      }
      if (nextType === 'expense' && !expenseCategories.some((c) => c.id === base.categoryId)) {
        base.categoryId = expenseCategories[0]?.id || ''
      }
      return base
    })
  }

  const handleChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationError = validateForm(form)
    if (validationError) {
      setError(validationError)
      return
    }

    if (form.type === 'transfer') {
      const payload = buildTransferPayload(form, context)
      dispatch({
        type: isEdit ? ACTIONS.UPDATE_TRANSACTION : ACTIONS.ADD_TRANSACTION,
        payload,
      })
    } else {
      const payload = buildMoneyPayload(form, context)
      dispatch({
        type: isEdit ? ACTIONS.UPDATE_TRANSACTION : ACTIONS.ADD_TRANSACTION,
        payload: [payload],
      })
    }

    onClose()
  }

  if (!isOpen) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6">
      <form
        className="w-full max-w-2xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
              {isEdit ? 'Edit transaction' : 'New transaction'}
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              {typeOptions.find((option) => option.id === form.type)?.label}
            </h2>
          </div>
          <button
            type="button"
            className="text-slate-400 transition hover:text-slate-600"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {typeOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              disabled={isEdit}
              className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
                form.type === option.id
                  ? 'border-brand-500 bg-brand-50 text-brand-600'
                  : 'border-slate-200 text-slate-500 hover:border-slate-300'
              } ${isEdit ? 'opacity-50' : ''}`}
              onClick={() => handleTypeChange(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>

        {error ? <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p> : null}

        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Date
            <input
              type="date"
              value={form.date}
              onChange={(event) => handleChange('date', event.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Description
            <input
              type="text"
              value={form.description}
              onChange={(event) => handleChange('description', event.target.value)}
              placeholder="e.g., Cash sale"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Amount
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={(event) => handleChange('amount', event.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </label>
          {form.type === 'transfer' ? (
            <>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                From account
                <select
                  value={form.fromAccountId}
                  onChange={(event) => handleChange('fromAccountId', event.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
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
                To account
                <select
                  value={form.toAccountId}
                  onChange={(event) => handleChange('toAccountId', event.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                >
                  <option value="">Select account</option>
                  {state.accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          ) : (
            <>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Category
                <select
                  value={form.categoryId}
                  onChange={(event) => handleChange('categoryId', event.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                >
                  <option value="">Select category</option>
                  {(form.type === 'income' ? incomeCategories : expenseCategories).map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Party (optional)
                <select
                  value={form.partyId}
                  onChange={(event) => handleChange('partyId', event.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                >
                  <option value="">None</option>
                  {state.parties.map((party) => (
                    <option key={party.id} value={party.id}>
                      {party.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Account
                <select
                  value={form.accountId}
                  onChange={(event) => handleChange('accountId', event.target.value)}
                  disabled={!form.isPaid}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                >
                  {state.accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Notes (optional)
                <textarea
                  value={form.notes}
                  onChange={(event) => handleChange('notes', event.target.value)}
                  rows={2}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={!form.isPaid}
                  onChange={(event) => handleChange('isPaid', !event.target.checked)}
                />
                Mark as unpaid / credit
              </label>
              {!form.isPaid ? (
                <label className="flex flex-col gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                  Due date (optional)
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(event) => handleChange('dueDate', event.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  />
                </label>
              ) : null}
            </>
          )}
        </div>

        {form.type === 'transfer' ? (
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Notes (optional)
            <textarea
              value={form.notes}
              onChange={(event) => handleChange('notes', event.target.value)}
              rows={2}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </label>
        ) : null}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            className="rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-600"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white"
          >
            {isEdit ? 'Save changes' : 'Add transaction'}
          </button>
        </div>
      </form>
    </div>
  )
}

const buildDefaultForm = (state) => {
  const today = formatDateInput(new Date())
  return {
    type: 'income',
    date: today,
    description: '',
    amount: '',
    categoryId: state.categories.find((category) => category.type === 'income')?.id || '',
    partyId: '',
    accountId: state.accounts[0]?.id || '',
    isPaid: true,
    dueDate: '',
    notes: '',
    fromAccountId: '',
    toAccountId: '',
  }
}

const buildFormFromContext = (state, context) => {
  if (!context || !context.transactions?.length) {
    return buildDefaultForm(state)
  }
  const base = context.transactions[0]
  if (context.type === 'transfer') {
    const fromEntry = context.transactions.find((txn) => txn.direction === 'out') || base
    const toEntry = context.transactions.find((txn) => txn.direction === 'in') || context.transactions[1]
    return {
      type: 'transfer',
      date: base.date,
      description: base.description,
      amount: base.amount,
      notes: base.notes || '',
      fromAccountId: fromEntry?.fromAccountId || fromEntry?.accountId || '',
      toAccountId: toEntry?.toAccountId || toEntry?.accountId || '',
      categoryId: '',
      partyId: '',
      accountId: '',
      isPaid: true,
      dueDate: '',
    }
  }
  return {
    type: context.type,
    date: base.date,
    description: base.description,
    amount: base.amount,
    categoryId: base.categoryId || '',
    partyId: base.partyId || '',
    accountId: base.accountId || state.accounts[0]?.id || '',
    isPaid: Boolean(base.accountId),
    dueDate: base.dueDate || '',
    notes: base.notes || '',
    fromAccountId: '',
    toAccountId: '',
  }
}

const validateForm = (form) => {
  if (!form.date) return 'Please select a date.'
  if (!form.amount || Number(form.amount) <= 0) return 'Amount must be greater than 0.'
  if (form.type !== 'transfer' && !form.categoryId) return 'Please choose a category.'
  if (form.type !== 'transfer' && form.isPaid && !form.accountId) return 'Please select an account.'
  if (form.type === 'transfer') {
    if (!form.fromAccountId || !form.toAccountId) return 'Please select both accounts.'
    if (form.fromAccountId === form.toAccountId) return 'From/To accounts must be different.'
  }
  return ''
}

const buildMoneyPayload = (form, context) => {
  const transaction = context?.transactions?.[0]
  return {
    id: transaction?.id,
    type: form.type,
    date: form.date,
    description: form.description,
    amount: Number(form.amount),
    categoryId: form.categoryId || null,
    partyId: form.partyId || null,
    accountId: form.isPaid ? form.accountId : null,
    paidAmount: form.isPaid ? Number(form.amount) : 0,
    dueDate: form.isPaid ? null : form.dueDate || null,
    notes: form.notes || '',
  }
}

const buildTransferPayload = (form, context) => {
  const transferId =
    context?.transactions?.[0]?.transferId || generateId()

  const debit = {
    id: context?.transactions?.find((txn) => txn.direction === 'out')?.id,
    type: 'transfer',
    date: form.date,
    description: form.description,
    amount: Number(form.amount),
    accountId: form.fromAccountId,
    fromAccountId: form.fromAccountId,
    toAccountId: form.toAccountId,
    transferId,
    direction: 'out',
    notes: form.notes || '',
  }

  const credit = {
    id: context?.transactions?.find((txn) => txn.direction === 'in')?.id,
    type: 'transfer',
    date: form.date,
    description: form.description,
    amount: Number(form.amount),
    accountId: form.toAccountId,
    fromAccountId: form.fromAccountId,
    toAccountId: form.toAccountId,
    transferId,
    direction: 'in',
    notes: form.notes || '',
  }

  return [debit, credit]
}

export default TransactionModal
