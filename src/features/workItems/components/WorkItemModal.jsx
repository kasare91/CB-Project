import { useEffect, useRef, useState } from 'react'
import { ACTIONS } from '@/app/constants'
import { useAppContext } from '@/app/AppProvider'
import { formatDateInput } from '@/utils/date'
import { generateId } from '@/utils/ids'
import { useToast } from '@/components/common/ToastProvider'
import {
  createAttachment,
  hydrateAttachments,
  prepareAttachmentsForSave,
  revokeAttachments,
} from '@/utils/attachments'

const statusOptions = [
  { id: 'new', label: 'New' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'ready', label: 'Ready' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'closed', label: 'Closed' },
]

const quickDueDateOptions = [
  { id: 'today', label: 'Today', days: 0 },
  { id: 'plus7', label: '+7 days', days: 7 },
  { id: 'plus14', label: '+14 days', days: 14 },
  { id: 'plus30', label: '+30 days', days: 30 },
]

const MAX_ATTACHMENTS = 3

const WorkItemModal = ({ isOpen, onClose, workItem }) => {
  const { state, dispatch } = useAppContext()
  const [form, setForm] = useState(buildDefaultForm())
  const [error, setError] = useState('')
  const [attachmentError, setAttachmentError] = useState('')
  const tempAttachmentsRef = useRef([])
  const { showToast } = useToast()

  const partyOptions = state.parties.filter((party) => !party.isDeleted)
  const accountOptions = state.accounts
  const isEdit = Boolean(workItem)

  useEffect(() => {
    if (!isOpen) return
    if (workItem) {
      setForm({
        partyId: workItem.partyId || '',
        description: workItem.description || '',
        totalAmount: workItem.totalAmount?.toString() || '',
        deposit: workItem.deposit?.toString() || '',
        dueDate: workItem.dueDate || '',
        notes: workItem.notes || '',
        status: workItem.status || 'new',
        recordDeposit: false,
        depositAccountId: '',
        attachments: hydrateAttachments(workItem.attachments || []),
      })
    } else {
      setForm(buildDefaultForm(state.parties, state.accounts))
    }
    setError('')
    setAttachmentError('')
  }, [isOpen, workItem, state.parties, state.accounts])

  useEffect(() => {
    tempAttachmentsRef.current = form.attachments.filter((attachment) => attachment?.__temp)
  }, [form.attachments])

  useEffect(() => {
    if (!isOpen && tempAttachmentsRef.current.length) {
      revokeAttachments(tempAttachmentsRef.current)
      tempAttachmentsRef.current = []
    }
  }, [isOpen])

  const heading = isEdit ? `Edit ${workItem.number}` : 'New work item'

  const handleDueDatePreset = (days) => {
    const base = form.dueDate ? new Date(form.dueDate) : new Date()
    const next = new Date(base)
    next.setDate(base.getDate() + days)
    setForm((current) => ({ ...current, dueDate: formatDateInput(next) }))
  }

  const handleAttachmentChange = async (event) => {
    const files = Array.from(event.target.files || [])
    if (!files.length) return
    const remainingSlots = MAX_ATTACHMENTS - form.attachments.length
    if (remainingSlots <= 0) {
      setAttachmentError('Maximum number of attachments reached.')
      event.target.value = ''
      return
    }
    const filesToUse = files.slice(0, remainingSlots)
    try {
      const created = await Promise.all(filesToUse.map((file) => createAttachment(file)))
      setForm((current) => ({
        ...current,
        attachments: [...current.attachments, ...created],
      }))
      setAttachmentError('')
    } catch (fileError) {
      setAttachmentError(fileError.message || 'Failed to add attachment.')
    } finally {
      event.target.value = ''
    }
  }

  const handleRemoveAttachment = (attachmentId) => {
    setForm((current) => {
      const nextAttachments = current.attachments.filter((attachment) => attachment.id !== attachmentId)
      const removed = current.attachments.find((attachment) => attachment.id === attachmentId)
      if (removed) {
        revokeAttachments([removed])
      }
      return { ...current, attachments: nextAttachments }
    })
    setAttachmentError('')
  }

  if (!isOpen) {
    return null
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationError = validateForm(form, isEdit)
    if (validationError) {
      setError(validationError)
      return
    }

    const id = workItem?.id || generateId()
    const number =
      workItem?.number ||
      buildWorkItemNumber(state.settings.templateType, state.settings.workItemCounter || 1)

    const payload = {
      id,
      number,
      partyId: form.partyId,
      description: form.description.trim(),
      totalAmount: roundCurrency(form.totalAmount),
      deposit: roundCurrency(form.deposit || 0),
      status: form.status,
      dueDate: form.dueDate || null,
      notes: form.notes.trim(),
      attachments: prepareAttachmentsForSave(form.attachments),
    }

    dispatch({
      type: isEdit ? ACTIONS.UPDATE_WORK_ITEM : ACTIONS.ADD_WORK_ITEM,
      payload,
    })
    showToast({
      type: 'success',
      title: isEdit ? 'Work item updated' : 'Work item created',
    })

    if (!isEdit) {
      dispatch({
        type: ACTIONS.UPDATE_SETTINGS,
        payload: {
          workItemCounter: (state.settings.workItemCounter || 1) + 1,
        },
      })
      maybeRecordDeposit(dispatch, payload, form)
    }

    onClose()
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
              {isEdit ? 'Update' : 'Create'}
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">{heading}</h2>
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

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Party
            <select
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.partyId}
              onChange={(event) => setForm((current) => ({ ...current, partyId: event.target.value }))}
            >
              <option value="">Select party</option>
              {partyOptions.map((party) => (
                <option key={party.id} value={party.id}>
                  {party.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Status
            <select
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.status}
              onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
            >
              {statusOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Description
          <input
            type="text"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            placeholder="Order summary"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Total amount
            <input
              type="number"
              min="0"
              step="0.01"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.totalAmount}
              onChange={(event) =>
                setForm((current) => ({ ...current, totalAmount: event.target.value }))
              }
              placeholder="0.00"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Deposit
            <input
              type="number"
              min="0"
              step="0.01"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              value={form.deposit}
              onChange={(event) => setForm((current) => ({ ...current, deposit: event.target.value }))}
              placeholder="0.00"
            />
          </label>
        </div>

        {!isEdit && Number(form.deposit || 0) > 0 ? (
          <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-600">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-200"
                checked={form.recordDeposit}
                onChange={(event) =>
                  setForm((current) => ({ ...current, recordDeposit: event.target.checked }))
                }
              />
              Record deposit payment now
            </label>
            <p className="mt-1 text-xs text-slate-500">
              Creates a payment transaction linked to this work item.
            </p>
            <label className="mt-3 flex flex-col gap-1 text-sm font-medium text-slate-700">
              Deposit account
              <select
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                value={form.depositAccountId}
                onChange={(event) =>
                  setForm((current) => ({ ...current, depositAccountId: event.target.value }))
                }
              >
                <option value="">Select account</option>
                {accountOptions.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            Due date
            <div className="flex flex-col gap-2">
              <input
                type="date"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                value={form.dueDate}
                onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))}
              />
              <div className="flex flex-wrap gap-2">
                {quickDueDateOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-brand-300 hover:text-brand-700"
                    onClick={() => handleDueDatePreset(option.days)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </label>
          <div className="rounded-xl border border-slate-200 p-4 sm:col-span-2">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">Attachments</p>
                <p className="text-xs text-slate-500">
                  Upload reference photos or measurements (JPEG/PNG, max 5MB). {form.attachments.length}/{MAX_ATTACHMENTS}{' '}
                  used.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center justify-center rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900">
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  className="hidden"
                  onChange={handleAttachmentChange}
                />
                Upload
              </label>
            </div>
            {attachmentError ? <p className="mt-2 text-sm text-rose-600">{attachmentError}</p> : null}
            {form.attachments.length ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {form.attachments.map((attachment) => {
                  const previewSrc = attachment.dataUrl || attachment.objectURL
                  if (!previewSrc) {
                    return null
                  }
                  return (
                    <div
                      key={attachment.id}
                      className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                    >
                      <img src={previewSrc} alt={attachment.fileName} className="h-24 w-full object-cover" />
                      <button
                        type="button"
                        className="absolute right-1 top-1 rounded-full bg-white/80 p-1 text-xs font-semibold text-slate-600 shadow"
                        onClick={() => handleRemoveAttachment(attachment.id)}
                        aria-label={`Remove ${attachment.fileName}`}
                      >
                        ✕
                      </button>
                      <p className="truncate px-2 py-1 text-xs text-slate-600">{attachment.fileName}</p>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500">No attachments yet.</p>
            )}
            <p className="mt-3 text-xs text-slate-500">
              Images are stored in your browser. Clearing cache or using another device may remove them.
            </p>
          </div>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Notes
          <textarea
            rows={3}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.notes}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            placeholder="Measurements, delivery instructions..."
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
            {isEdit ? 'Save changes' : 'Create work item'}
          </button>
        </div>
      </form>
    </div>
  )
}

const buildDefaultForm = (parties = [], accounts = []) => ({
  partyId: parties[0]?.id || '',
  description: '',
  totalAmount: '',
  deposit: '',
  dueDate: '',
  notes: '',
  status: 'new',
  recordDeposit: true,
  depositAccountId: accounts[0]?.id || '',
  attachments: [],
})

const validateForm = (form, isEdit) => {
  if (!form.partyId) return 'Select a party.'
  if (!form.description.trim()) return 'Description is required.'
  const amount = Number(form.totalAmount)
  if (!amount || amount <= 0) return 'Total amount must be greater than 0.'
  if (!isEdit && form.recordDeposit && Number(form.deposit || 0) > 0 && !form.depositAccountId) {
    return 'Select an account for the deposit.'
  }
  return ''
}

const roundCurrency = (value) => Math.round(Number(value || 0) * 100) / 100

const buildWorkItemNumber = (templateType, counter) => {
  const prefix = {
    tailor: 'ORD',
    service: 'JOB',
    trader: 'SALE',
  }[templateType] || 'JOB'
  return `${prefix}-${String(counter).padStart(3, '0')}`
}

const maybeRecordDeposit = (dispatch, workItem, form) => {
  const depositValue = roundCurrency(form.deposit || 0)
  if (!form.recordDeposit || !depositValue || !form.depositAccountId) {
    return
  }

  const payload = {
    type: 'payment',
    date: formatDateInput(new Date()),
    description: `Deposit for ${workItem.number}`,
    amount: depositValue,
    partyId: workItem.partyId,
    accountId: form.depositAccountId,
    notes: '',
    direction: 'in',
    workItemId: workItem.id,
    attachments: [],
    categoryId: null,
  }

  dispatch({
    type: ACTIONS.ADD_TRANSACTION,
    payload: [payload],
  })
}

export default WorkItemModal
