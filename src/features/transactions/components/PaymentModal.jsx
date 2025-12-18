import { useEffect, useMemo, useState } from 'react'
import { ACTIONS } from '@/app/constants'
import { useAppContext } from '@/app/AppProvider'
import { formatDateInput } from '@/utils/date'
import { useToast } from '@/components/common/ToastProvider'

const directionOptions = [
  { id: 'in', label: 'Receive Payment (Money In)' },
  { id: 'out', label: 'Make Payment (Money Out)' },
]

const PaymentModal = ({ isOpen, onClose, party, workItem, defaultDirection = 'in' }) => {
  const { state, dispatch } = useAppContext()
  const [form, setForm] = useState(buildDefaultForm(state.accounts, defaultDirection, party, workItem))
  const [error, setError] = useState('')
  const { showToast } = useToast()

  useEffect(() => {
    if (isOpen) {
      setForm(buildDefaultForm(state.accounts, defaultDirection, party, workItem))
      setError('')
    }
  }, [isOpen, state.accounts, defaultDirection, party, workItem])

  const accountOptions = useMemo(
    () => state.accounts.map((account) => ({ id: account.id, name: account.name })),
    [state.accounts],
  )

  if (!isOpen) {
    return null
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.date) {
      setError('Date is required.')
      return
    }
    if (!form.accountId) {
      setError('Please select an account.')
      return
    }
    const amountValue = Number(form.amount)
    if (!amountValue || amountValue <= 0) {
      setError('Amount must be greater than 0.')
      return
    }

    const roundedAmount = Math.round(amountValue * 100) / 100
    const payload = {
      type: 'payment',
      date: form.date,
      description: form.description?.trim() || buildDefaultDescription(party, form.direction, workItem),
      amount: roundedAmount,
      partyId: party?.id || workItem?.partyId || null,
      accountId: form.accountId,
      notes: form.notes.trim(),
      direction: form.direction,
      workItemId: workItem?.id || null,
      attachments: [],
      categoryId: null,
    }

    dispatch({
      type: ACTIONS.ADD_TRANSACTION,
      payload: [payload],
    })
    showToast({
      type: 'success',
      title: `Payment ${form.direction === 'in' ? 'received' : 'recorded'}`,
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
              Record payment
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              {party?.name || workItem?.number || 'Payment'}
            </h2>
            {workItem ? (
              <p className="text-sm text-slate-500">{workItem.description || 'Linked work item'}</p>
            ) : null}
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

        <div className="flex flex-wrap gap-2">
          {directionOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
                form.direction === option.id
                  ? 'border-brand-500 bg-brand-50 text-brand-600'
                  : 'border-slate-200 text-slate-500 hover:border-slate-300'
              }`}
              onClick={() => setForm((current) => ({ ...current, direction: option.id }))}
            >
              {option.label}
            </button>
          ))}
        </div>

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
            Account
            <select
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.accountId}
              onChange={(event) =>
                setForm((current) => ({ ...current, accountId: event.target.value }))
              }
            >
              <option value="">Select account</option>
              {accountOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Amount
          <input
            type="number"
            min="0"
            step="0.01"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.amount}
            onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
            placeholder="0.00"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Description
          <input
            type="text"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.description}
            onChange={(event) =>
              setForm((current) => ({ ...current, description: event.target.value }))
            }
            placeholder={`Payment ${form.direction === 'in' ? 'received' : 'made'}`}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Notes
          <textarea
            rows={3}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.notes}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            placeholder="Optional details for this payment"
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
            Record payment
          </button>
        </div>
      </form>
    </div>
  )
}

const buildDefaultForm = (accounts = [], direction = 'in', party, workItem) => ({
  date: formatDateInput(new Date()),
  accountId: accounts[0]?.id || '',
  amount: '',
  description: buildDefaultDescription(party, direction, workItem),
  notes: '',
  direction,
})

const buildDefaultDescription = (party, direction, workItem) => {
  if (workItem?.number) {
    return `Payment for ${workItem.number}`
  }
  if (!party?.name) {
    return direction === 'in' ? 'Payment received' : 'Payment to party'
  }
  return direction === 'in'
    ? `Payment from ${party.name}`
    : `Payment to ${party.name}`
}

export default PaymentModal
