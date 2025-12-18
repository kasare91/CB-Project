import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import { ACTIONS } from '@/app/constants'
import {
  getWorkItemPaymentSummary,
  isPartyOverdue,
  selectPartyPayable,
  selectPartyReceivable,
} from '@/app/selectors'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'
import PartyModal from './components/PartyModal'
import PaymentModal from '../transactions/components/PaymentModal'
import TransactionList from '../transactions/components/TransactionList'
import TransactionDetailModal from '../transactions/components/TransactionDetailModal'
import TransactionModal from '../transactions/components/TransactionModal'
import { useToast } from '@/components/common/ToastProvider'

const PartyDetailPage = () => {
  const { partyId } = useParams()
  const navigate = useNavigate()
  const { state, dispatch } = useAppContext()
  const [tab, setTab] = useState('transactions')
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
  const { showToast } = useToast()

  const party = state.parties.find((item) => item.id === partyId && !item.isDeleted)

  const receivable = useMemo(
    () => (party ? selectPartyReceivable(party.id, state.transactions, state.workItems) : 0),
    [party, state.transactions, state.workItems],
  )

  const payable = useMemo(
    () => (party ? selectPartyPayable(party.id, state.transactions) : 0),
    [party, state.transactions],
  )

  const overdue = useMemo(
    () => (party ? isPartyOverdue(party.id, state.transactions, state.workItems) : false),
    [party, state.transactions, state.workItems],
  )

  const defaultDirection = receivable >= payable ? 'in' : 'out'

  const partyTransactions = useMemo(() => {
    if (!party) return []
    return state.transactions
      .filter((txn) => txn.partyId === party.id)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  }, [party, state.transactions])

  const partyWorkItems = useMemo(() => {
    if (!party) return []
    return state.workItems
      .filter((item) => item.partyId === party.id && !item.isDeleted)
      .map((item) => ({
        ...item,
        paymentSummary: getWorkItemPaymentSummary(item, state.transactions),
      }))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
  }, [party, state.workItems, state.transactions])

  const categoriesMap = useMemo(() => mapById(state.categories), [state.categories])
  const partiesMap = useMemo(() => mapById(state.parties), [state.parties])
  const accountsMap = useMemo(() => mapById(state.accounts), [state.accounts])

  if (!party) {
    return (
      <div className="space-y-6">
        <PageHeader title="Party not found" description="The requested customer or supplier is missing." />
        <button
          type="button"
          className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          onClick={() => navigate('/parties')}
        >
          Back to parties
        </button>
      </div>
    )
  }

  const net = receivable - payable

  const handleDelete = () => {
    const hasTransactions = state.transactions.some((txn) => txn.partyId === party.id)
    const hasWorkItems = state.workItems.some((item) => item.partyId === party.id)
    if (hasTransactions || hasWorkItems) {
      window.alert('Cannot delete party with linked transactions or work items.')
      return
    }
    const confirmed = window.confirm('Delete this party? This action cannot be undone.')
    if (!confirmed) return
    dispatch({ type: ACTIONS.DELETE_PARTY, payload: party.id })
    showToast({ type: 'success', title: 'Party deleted' })
    navigate('/parties')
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
        title={party.name}
        description={party.type === 'supplier' ? 'Supplier' : 'Customer'}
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

      <section className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-900">Profile</h3>
          {overdue ? (
            <p className="mt-1 text-sm font-semibold text-rose-600">
              Overdue balance detected. Follow up with this party soon.
            </p>
          ) : (
            <p className="mt-1 text-sm text-slate-500">Contact info and notes for this party.</p>
          )}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Phone</p>
              <p className="text-sm font-semibold text-slate-900">{party.phone || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Email</p>
              <p className="text-sm font-semibold text-slate-900">{party.email || 'Not provided'}</p>
            </div>
          </div>
          {party.notes ? (
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Notes</p>
              <p className="mt-1 whitespace-pre-line">{party.notes}</p>
            </div>
          ) : null}
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Balance summary</h3>
          <div className="mt-4 space-y-3 text-sm">
            <BalanceRow label="Receivable" value={receivable} tone="positive" />
            <BalanceRow label="Payable" value={payable} tone="negative" />
            <BalanceRow
              label="Net"
              value={net}
              tone={net >= 0 ? 'positive' : 'negative'}
            />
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

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex gap-2">
            {['transactions', 'workItems'].map((key) => (
              <button
                key={key}
                type="button"
                className={`rounded-full px-4 py-1 text-sm font-semibold ${
                  tab === key ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
                onClick={() => setTab(key)}
              >
                {key === 'transactions' ? 'Transactions' : 'Work items'}
              </button>
            ))}
          </div>
        </div>
        <div className="p-5">
          {tab === 'transactions' ? (
            <TransactionList
              transactions={partyTransactions}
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
              emptyMessage="No transactions yet for this party."
            />
          ) : (
            <PartyWorkItemList
              workItems={partyWorkItems}
              onSelect={(workItem) => navigate(`/work-items/${workItem.id}`)}
            />
          )}
        </div>
      </section>

      {editModalOpen ? (
        <PartyModal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} party={party} />
      ) : null}

      {paymentModalOpen ? (
        <PaymentModal
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          party={party}
          defaultDirection={defaultDirection}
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

const mapById = (items = []) => {
  return items.reduce((acc, item) => {
    acc[item.id] = item
    return acc
  }, {})
}

const BalanceRow = ({ label, value, tone }) => (
  <p className="flex items-center justify-between text-sm text-slate-600">
    <span>{label}</span>
    <span className={`font-semibold ${tone === 'positive' ? 'text-emerald-600' : 'text-rose-600'}`}>
      {formatCurrency(Math.abs(value))}
      {tone === 'negative' && value !== 0 ? ' owed' : ''}
    </span>
  </p>
)

const PartyWorkItemList = ({ workItems, onSelect }) => {
  if (!workItems.length) {
    return <p className="text-sm text-slate-500">No work items linked to this party.</p>
  }

  return (
    <ul className="divide-y divide-slate-100">
      {workItems.map((workItem) => {
        const { paidAmount, outstanding, paymentStatus } = workItem.paymentSummary
        return (
          <li key={workItem.id}>
            <button
              type="button"
              className="flex w-full flex-col gap-2 text-left py-3"
              onClick={() => onSelect?.(workItem)}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  {workItem.number || 'Work item'} · {workItem.description}
                </p>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  {workItem.status?.replace('_', ' ') || 'new'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Due {workItem.dueDate ? formatDate(workItem.dueDate) : 'No due date'}
              </p>
              <div className="flex flex-wrap gap-4 text-sm">
                <span className="text-slate-600">
                  Total <span className="font-semibold">{formatCurrency(workItem.totalAmount)}</span>
                </span>
                <span className="text-emerald-600">
                  Paid <span className="font-semibold">{formatCurrency(paidAmount)}</span>
                </span>
                <span className="text-rose-600">
                  Outstanding <span className="font-semibold">{formatCurrency(outstanding)}</span>
                </span>
                <span className="text-xs uppercase tracking-[0.3em] text-slate-400">
                  {paymentStatus}
                </span>
              </div>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
const getRelatedTransactions = (transaction, transactions = []) => {
  if (transaction.type !== 'transfer' || !transaction.transferId) {
    return [transaction]
  }
  return transactions.filter((txn) => txn.transferId === transaction.transferId)
}

export default PartyDetailPage
