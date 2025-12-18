import { useEffect, useState } from 'react'
import { ACTIONS } from '@/app/constants'
import { useAppContext } from '@/app/AppProvider'
import { useToast } from '@/components/common/ToastProvider'

const defaultForm = {
  id: null,
  name: '',
  type: 'customer',
  phone: '',
  email: '',
  notes: '',
}

const PartyModal = ({ isOpen, onClose, party }) => {
  const { dispatch } = useAppContext()
  const [form, setForm] = useState(defaultForm)
  const [error, setError] = useState('')
  const { showToast } = useToast()

  useEffect(() => {
    if (!isOpen) return
    if (party) {
      setForm({
        id: party.id,
        name: party.name || '',
        type: party.type || 'customer',
        phone: party.phone || '',
        email: party.email || '',
        notes: party.notes || '',
      })
    } else {
      setForm(defaultForm)
    }
    setError('')
  }, [isOpen, party])

  if (!isOpen) {
    return null
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.name.trim()) {
      setError('Name is required.')
      return
    }
    const payload = {
      id: form.id,
      name: form.name.trim(),
      type: form.type,
      phone: form.phone.trim() || '',
      email: form.email.trim() || '',
      notes: form.notes.trim(),
    }
    dispatch({
      type: form.id ? ACTIONS.UPDATE_PARTY : ACTIONS.ADD_PARTY,
      payload,
    })
    showToast({
      type: 'success',
      title: form.id ? 'Party updated' : 'Party added',
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6">
      <form
        className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
              {party ? 'Edit party' : 'Add party'}
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              {party ? party.name : 'New party'}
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
            placeholder="e.g., Ama Mensah"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Type
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.type}
            onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
          >
            <option value="customer">Customer</option>
            <option value="supplier">Supplier</option>
            <option value="both">Both</option>
          </select>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Phone
            <input
              type="tel"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.phone}
              onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
              placeholder="024..."
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Email
            <input
              type="email"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="name@example.com"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Notes
          <textarea
            rows={3}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.notes}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            placeholder="Delivery preferences, agreements..."
          />
        </label>

        {error ? <p className="text-sm text-rose-600">{error}</p> : null}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:text-slate-800"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
          >
            {party ? 'Save changes' : 'Add party'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default PartyModal
