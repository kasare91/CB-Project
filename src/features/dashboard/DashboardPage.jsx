import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'
import TransactionModal from '@/features/transactions/components/TransactionModal'
import TransactionDetailModal from '@/features/transactions/components/TransactionDetailModal'
import WorkItemModal from '@/features/workItems/components/WorkItemModal'
import {
  computeTodayMoneyIn,
  computeTodayMoneyOut,
  computeTotalOverdueAmount,
  getOverdueAlerts,
  getActiveWorkItemCount,
  getRecentTransactions,
} from '@/utils/dashboard'

const quickActions = [
  { id: 'income', label: 'Money In', description: 'Record incoming cash' },
  { id: 'expense', label: 'Money Out', description: 'Track an expense' },
  { id: 'transfer', label: 'Transfer', description: 'Move funds between accounts' },
  { id: 'work', label: 'New order/job', description: 'Create a work item' },
]

const DashboardPage = () => {
  const { state } = useAppContext()
  const navigate = useNavigate()
  const [transactionModalState, setTransactionModalState] = useState({
    open: false,
    mode: 'add',
    initialType: 'income',
    context: null,
  })
  const [workItemModalOpen, setWorkItemModalOpen] = useState(false)
  const [detailState, setDetailState] = useState({
    open: false,
    transaction: null,
    related: [],
  })

  const metrics = useMemo(
    () => ({
      todayIn: computeTodayMoneyIn(state.transactions),
      todayOut: computeTodayMoneyOut(state.transactions),
      totalOverdue: computeTotalOverdueAmount(state.transactions, state.workItems),
      activeWorkItems: getActiveWorkItemCount(state.workItems),
    }),
    [state.transactions, state.workItems],
  )

  const overdueAlerts = useMemo(
    () => getOverdueAlerts(state.transactions, state.workItems, state.parties),
    [state.transactions, state.workItems, state.parties],
  )

  const recentTransactions = useMemo(
    () => getRecentTransactions(state.transactions),
    [state.transactions],
  )

  const categoriesMap = useMemo(() => mapById(state.categories), [state.categories])
  const partiesMap = useMemo(() => mapById(state.parties), [state.parties])
  const accountsMap = useMemo(() => mapById(state.accounts), [state.accounts])

  const openTransactionModal = (type) => {
    if (type === 'work') {
      setWorkItemModalOpen(true)
      return
    }
    setTransactionModalState({
      open: true,
      mode: 'add',
      initialType: type,
      context: null,
    })
  }

  const closeTransactionModal = () =>
    setTransactionModalState({
      open: false,
      mode: 'add',
      initialType: 'income',
      context: null,
    })

  const openTransactionDetail = (transaction) => {
    setDetailState({
      open: true,
      transaction,
      related: getRelatedTransactions(transaction, state.transactions),
    })
  }

  const closeTransactionDetail = () =>
    setDetailState({
      open: false,
      transaction: null,
      related: [],
    })

  const handleEditTransaction = (transaction) => {
    if (!transaction) return
    const related = getRelatedTransactions(transaction, state.transactions)
    setTransactionModalState({
      open: true,
      mode: 'edit',
      initialType: transaction.type,
      context: {
        type: transaction.type === 'transfer' ? 'transfer' : transaction.type,
        transactions: related,
      },
    })
  }

const metricCards = [
  {
    id: 'today-in',
    label: "Today's Money In",
    value: formatCurrency(metrics.todayIn),
    },
    {
      id: 'today-out',
      label: "Today's Money Out",
      value: formatCurrency(metrics.todayOut),
    },
    {
      id: 'overdue',
      label: 'Total Overdue',
      value: formatCurrency(metrics.totalOverdue),
      onClick: () => navigate('/parties?balance=overdue'),
    },
    {
      id: 'active-work',
      label: 'Active Work Items',
      value: metrics.activeWorkItems,
      onClick: () => navigate('/work-items?status=active'),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Live money activity, overdue alerts, and quick actions."
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Quick actions</h3>
        <p className="mt-1 text-sm text-slate-500">
          Jump straight into frequently used flows.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <button
              key={action.id}
              type="button"
              className="rounded-2xl border border-slate-200 p-4 text-left transition hover:border-brand-300 hover:bg-brand-50"
              onClick={() => openTransactionModal(action.id)}
            >
              <p className="text-sm font-semibold text-slate-900">{action.label}</p>
              <p className="text-xs text-slate-500">{action.description}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => (
          <article
            key={card.id}
            className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ${
              card.onClick ? 'cursor-pointer transition hover:border-brand-300 hover:bg-brand-50' : ''
            }`}
            onClick={card.onClick}
          >
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-900">{card.value}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Overdue alerts</h3>
          <p className="mt-1 text-sm text-slate-500">
            Top 5 parties or work items needing attention.
          </p>
          {overdueAlerts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No overdue balances 🎉</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 text-sm">
              {overdueAlerts.map((alert) => (
                <li key={`${alert.type}-${alert.id}`} className="py-3">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between text-left"
                    onClick={() => {
                      const target =
                        alert.type === 'workItem'
                          ? `/work-items/${alert.id}`
                          : alert.partyId
                            ? `/parties/${alert.partyId}`
                            : null
                      if (target) {
                        navigate(target)
                      }
                    }}
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{alert.label}</p>
                      <p className="text-xs text-slate-500">
                        {alert.counterparty} • {alert.daysOverdue} days overdue
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-rose-600">
                      {formatCurrency(alert.amount)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Recent transactions</h3>
          <p className="mt-1 text-sm text-slate-500">
            Latest 10 entries. Click any row for details.
          </p>
          {recentTransactions.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No transactions yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {recentTransactions.map((transaction) => (
                <li key={transaction.id}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-2 py-3 text-left text-sm"
                    onClick={() => openTransactionDetail(transaction)}
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {transaction.description || 'No description'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDate(transaction.date)} • {transaction.type}
                      </p>
                    </div>
                    <span className={`font-semibold ${amountColor(transaction)}`}>
                      {formatCurrency(transaction.amount)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      {transactionModalState.open ? (
        <TransactionModal
          isOpen={transactionModalState.open}
          mode={transactionModalState.mode}
          context={transactionModalState.context}
          initialType={transactionModalState.initialType}
          onClose={closeTransactionModal}
        />
      ) : null}

      {workItemModalOpen ? (
        <WorkItemModal isOpen={workItemModalOpen} onClose={() => setWorkItemModalOpen(false)} />
      ) : null}

      {detailState.open && detailState.transaction ? (
        <TransactionDetailModal
          transaction={detailState.transaction}
          related={detailState.related}
          categoriesMap={categoriesMap}
          partiesMap={partiesMap}
          accountsMap={accountsMap}
          onClose={closeTransactionDetail}
          onEdit={() => {
            closeTransactionDetail()
            handleEditTransaction(detailState.transaction)
          }}
        />
      ) : null}
    </div>
  )
}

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
  return 'text-slate-700'
}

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

export default DashboardPage
