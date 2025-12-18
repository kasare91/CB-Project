import { ACTIONS } from '@/app/constants'
import { useAppContext } from '@/app/AppProvider'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'
import AttachmentGallery from '@/components/common/AttachmentGallery'
import { useToast } from '@/components/common/ToastProvider'
import { revokeAttachments } from '@/utils/attachments'

const TransactionDetailModal = ({
  transaction,
  related,
  categoriesMap,
  partiesMap,
  accountsMap,
  onClose,
  onEdit,
}) => {
  const { dispatch } = useAppContext()
  const { showToast } = useToast()

  const handleDelete = () => {
    if (transaction.workItemId) {
      window.alert('Cannot delete this transaction because it is linked to a work item.')
      return
    }
    if (!window.confirm('Delete this transaction? This cannot be undone.')) {
      return
    }
    const ids =
      transaction.type === 'transfer'
        ? related.map((item) => item.id)
        : [transaction.id]
    const attachmentsToRevoke = related.flatMap((item) => item.attachments || [])
    if (attachmentsToRevoke.length) {
      revokeAttachments(attachmentsToRevoke)
    }
    dispatch({
      type: ACTIONS.DELETE_TRANSACTION,
      payload: ids,
    })
    showToast({ type: 'success', title: 'Transaction deleted' })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
              {transaction.type}
            </p>
            <h2 className="text-2xl font-semibold text-slate-900">
              {transaction.description || 'No description'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{formatDate(transaction.date)}</p>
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
        <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-2xl font-semibold">
          <span className={amountColor(transaction)}>{formatCurrency(transaction.amount)}</span>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-4 text-sm text-slate-600">
          <DetailItem label="Category">
            {transaction.categoryId ? categoriesMap[transaction.categoryId]?.name : '—'}
          </DetailItem>
          <DetailItem label="Party">
            {transaction.partyId ? partiesMap[transaction.partyId]?.name : '—'}
          </DetailItem>
          <DetailItem label="Account">{deriveAccountLabel(transaction, accountsMap)}</DetailItem>
          <DetailItem label="Notes">{transaction.notes || '—'}</DetailItem>
          {transaction.dueDate ? (
            <DetailItem label="Due date">{formatDate(transaction.dueDate)}</DetailItem>
          ) : null}
        </dl>
        {transaction.type === 'transfer' && related.length === 2 ? (
          <div className="mt-4 rounded-xl border border-slate-200 p-4 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">Transfer details</p>
            <p>
              {accountsMap[related[0].fromAccountId]?.name || '—'} →{' '}
              {accountsMap[related[0].toAccountId]?.name || '—'}
            </p>
          </div>
        ) : null}
        {transaction.attachments?.length ? (
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Attachments</p>
            <div className="mt-3">
              <AttachmentGallery attachments={transaction.attachments} />
            </div>
          </div>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            onClick={handleDelete}
          >
            Delete
          </button>
          <button
            type="button"
            className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
            onClick={onEdit}
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  )
}

const DetailItem = ({ label, children }) => (
  <div>
    <dt className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">{label}</dt>
    <dd className="mt-1 text-sm text-slate-700">{children}</dd>
  </div>
)

const amountColor = (transaction) => {
  if (transaction.type === 'income' || transaction.direction === 'in') {
    return 'text-emerald-600'
  }
  if (transaction.type === 'expense' || transaction.direction === 'out') {
    return 'text-rose-600'
  }
  if (transaction.type === 'transfer') {
    return 'text-sky-600'
  }
  return 'text-slate-800'
}

const deriveAccountLabel = (transaction, accountsMap) => {
  if (transaction.type === 'transfer') {
    const from = accountsMap[transaction.fromAccountId]?.name || '—'
    const to = accountsMap[transaction.toAccountId]?.name || '—'
    return `${from} → ${to}`
  }
  if (transaction.accountId) {
    return accountsMap[transaction.accountId]?.name || '—'
  }
  return '—'
}

export default TransactionDetailModal
