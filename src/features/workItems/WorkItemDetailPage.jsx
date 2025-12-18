import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import { ACTIONS } from '@/app/constants'
import {
  getWorkItemPaymentSummary,
  isWorkItemOverdue,
} from '@/app/selectors'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'
import WorkItemModal from './components/WorkItemModal'
import PaymentModal from '../transactions/components/PaymentModal'
import TransactionList from '../transactions/components/TransactionList'
import TransactionDetailModal from '../transactions/components/TransactionDetailModal'
import TransactionModal from '../transactions/components/TransactionModal'
import AttachmentGallery from '@/components/common/AttachmentGallery'
import { useToast } from '@/components/common/ToastProvider'
import { revokeAttachments } from '@/utils/attachments'

const statusOptions = ['new', 'in_progress', 'ready', 'delivered', 'closed']

const WorkItemDetailPage = () => {
  const { workItemId } = useParams()
  const navigate = useNavigate()
  const { state, dispatch } = useAppContext()
  const { showToast } = useToast()
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [transactionDetail, setTransactionDetail] = useState({
    open: false,
    transaction: null,
    related: [],
  })
  const [transactionModalState, setTransactionModalState] = useState({
    open: false,
    context: null,
  })

  const workItem = state.workItems.find((item) => item.id === workItemId && !item.isDeleted)
  const party = workItem ? state.parties.find((p) => p.id === workItem.partyId) : null

  const paymentSummary = useMemo(
    () => getWorkItemPaymentSummary(workItem, state.transactions),
    [workItem, state.transactions],
  )

  const paymentTransactions = useMemo(() => {
    if (!workItem) return []
    return state.transactions
      .filter((txn) => txn.workItemId === workItem.id)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  }, [state.transactions, workItem])

  const categoriesMap = useMemo(() => mapById(state.categories), [state.categories])
  const partiesMap = useMemo(() => mapById(state.parties), [state.parties])
  const accountsMap = useMemo(() => mapById(state.accounts), [state.accounts])

  if (!workItem) {
    return (
      <div className="space-y-6">
        <PageHeader title="Work item not found" description="This order/job may have been deleted." />
        <button
          type="button"
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          onClick={() => navigate('/work-items')}
        >
          Back to work items
        </button>
      </div>
    )
  }

  const overdue = isWorkItemOverdue(workItem, paymentSummary.paidAmount)

  const handleStatusChange = (status) => {
    if (status === workItem.status) return
    dispatch({
      type: ACTIONS.UPDATE_WORK_ITEM_STATUS,
      payload: { id: workItem.id, status },
    })
  }

  const handleDelete = () => {
    const hasPayments = state.transactions.some((txn) => txn.workItemId === workItem.id)
    if (hasPayments) {
      window.alert('Cannot delete work item with recorded payments.')
      return
    }
    if (!window.confirm('Delete this work item? This cannot be undone.')) {
      return
    }
    revokeAttachments(workItem.attachments || [])
    dispatch({ type: ACTIONS.DELETE_WORK_ITEM, payload: workItem.id })
    showToast({ type: 'success', title: 'Work item deleted' })
    navigate('/work-items')
  }

  const handleTransactionEdit = (transaction) => {
    if (!transaction) return
    const related = getRelatedTransactions(transaction, state.transactions)
    setTransactionModalState({
      open: true,
      context: {
        type: transaction.type === 'transfer' ? 'transfer' : transaction.type,
        transactions: related,
      },
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${workItem.number} · ${workItem.description}`}
        description={party?.name || 'No party selected'}
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              onClick={() => setEditModalOpen(true)}
            >
              Edit
            </button>
            <button
              type="button"
              className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:border-rose-300"
              onClick={handleDelete}
            >
              Delete
            </button>
          </div>
        }
      />

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Status</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {statusOptions.map((status) => (
              <button
                key={status}
                type="button"
                className={`rounded-full border px-3 py-1 text-sm font-semibold transition ${
                  status === workItem.status
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
                onClick={() => handleStatusChange(status)}
              >
                {status.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
          {overdue ? (
            <p className="mt-3 text-sm font-semibold text-rose-600">
              Overdue — follow up with the customer to complete delivery/payment.
            </p>
          ) : null}
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Payment summary</h3>
          <div className="mt-4 grid gap-3 text-sm text-slate-600">
            <SummaryRow label="Total amount" value={workItem.totalAmount} tone="neutral" />
            <SummaryRow label="Deposit" value={workItem.deposit || 0} tone="positive" />
            <SummaryRow label="Paid" value={paymentSummary.paidAmount} tone="positive" />
            <SummaryRow label="Outstanding" value={paymentSummary.outstanding} tone="negative" />
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
              Payment status: {paymentSummary.paymentStatus}
            </p>
          </div>
          <button
            type="button"
            className="mt-4 w-full rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
            onClick={() => setPaymentModalOpen(true)}
          >
            Record payment
          </button>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Details</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <DetailItem label="Party">
            {party ? (
              <button
                type="button"
                className="text-brand-600 underline"
                onClick={() => navigate(`/parties/${party.id}`)}
              >
                {party.name}
              </button>
            ) : (
              'No party selected'
            )}
          </DetailItem>
          <DetailItem label="Due date">
            {workItem.dueDate ? formatDate(workItem.dueDate) : 'No due date'}
          </DetailItem>
          <DetailItem label="Created">
            {workItem.createdAt ? formatDate(workItem.createdAt) : 'Not tracked'}
          </DetailItem>
          <DetailItem label="Notes">{workItem.notes || 'None'}</DetailItem>
        </div>
        <div className="mt-4">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Attachments</p>
          {workItem.attachments?.length ? (
            <div className="mt-3">
              <AttachmentGallery attachments={workItem.attachments} />
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No attachments uploaded for this work item.</p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">Payment history</h3>
        </div>
        <div className="p-5">
          <TransactionList
            transactions={paymentTransactions}
            categoriesMap={categoriesMap}
            partiesMap={partiesMap}
            accountsMap={accountsMap}
            onRowClick={(txn) =>
              setTransactionDetail({
                open: true,
                transaction: txn,
                related: getRelatedTransactions(txn, state.transactions),
              })
            }
            emptyMessage="No payments recorded for this work item."
          />
        </div>
      </section>

      {editModalOpen ? (
        <WorkItemModal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} workItem={workItem} />
      ) : null}

      {paymentModalOpen ? (
        <PaymentModal
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          party={party}
          workItem={workItem}
        />
      ) : null}

      {transactionDetail.open && transactionDetail.transaction ? (
        <TransactionDetailModal
          transaction={transactionDetail.transaction}
          related={transactionDetail.related}
          categoriesMap={categoriesMap}
          partiesMap={partiesMap}
          accountsMap={accountsMap}
          onClose={() =>
            setTransactionDetail({
              open: false,
              transaction: null,
              related: [],
            })
          }
          onEdit={() => {
            handleTransactionEdit(transactionDetail.transaction)
            setTransactionDetail({
              open: false,
              transaction: null,
              related: [],
            })
          }}
        />
      ) : null}

      {transactionModalState.open ? (
        <TransactionModal
          isOpen={transactionModalState.open}
          mode="edit"
          context={transactionModalState.context}
          onClose={() =>
            setTransactionModalState({
              open: false,
              context: null,
            })
          }
        />
      ) : null}
    </div>
  )
}

const SummaryRow = ({ label, value, tone }) => (
  <p className="flex items-center justify-between text-sm">
    <span className="text-slate-600">{label}</span>
    <span
      className={`font-semibold ${
        tone === 'negative'
          ? 'text-rose-600'
          : tone === 'positive'
            ? 'text-emerald-600'
            : 'text-slate-900'
      }`}
    >
      {formatCurrency(value)}
    </span>
  </p>
)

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

const getRelatedTransactions = (transaction, transactions = []) => {
  if (transaction.type !== 'transfer' || !transaction.transferId) {
    return [transaction]
  }
  return transactions.filter((txn) => txn.transferId === transaction.transferId)
}

export default WorkItemDetailPage
