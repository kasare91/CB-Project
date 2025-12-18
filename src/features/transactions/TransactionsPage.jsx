import { useMemo, useState } from 'react'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import TransactionFilters from './components/TransactionFilters'
import TransactionList from './components/TransactionList'
import TransactionModal from './components/TransactionModal'
import TransactionDetailModal from './components/TransactionDetailModal'

const createDefaultFilters = () => {
  const today = new Date()
  const start = new Date(today.getFullYear(), today.getMonth(), 1)
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0)
  const toInput = (date) => date.toISOString().split('T')[0]

  return {
    datePreset: 'this_month',
    startDate: toInput(start),
    endDate: toInput(end),
    type: 'all',
    categoryId: 'all',
    partyId: 'all',
    accountId: 'all',
    search: '',
  }
}

const TransactionsPage = () => {
  const { state } = useAppContext()
  const [filters, setFilters] = useState(() => createDefaultFilters())
  const [modalState, setModalState] = useState({
    open: false,
    mode: 'add',
    context: null,
  })
  const [detailState, setDetailState] = useState({
    open: false,
    transaction: null,
    related: [],
  })

  const categoriesMap = useMemo(() => mapById(state.categories), [state.categories])
  const partiesMap = useMemo(() => mapById(state.parties), [state.parties])
  const accountsMap = useMemo(() => mapById(state.accounts), [state.accounts])
  const partyOptions = useMemo(
    () => state.parties.filter((party) => !party.isDeleted),
    [state.parties],
  )

  const filteredTransactions = useMemo(
    () => filterTransactions(state.transactions, filters),
    [state.transactions, filters],
  )

  const sortedTransactions = useMemo(
    () =>
      [...filteredTransactions].sort((a, b) => {
        if (a.date === b.date) {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        }
        return a.date < b.date ? 1 : -1
      }),
    [filteredTransactions],
  )

  const openCreateModal = () => {
    setModalState({
      open: true,
      mode: 'add',
      context: null,
    })
  }

  const openEditModal = (transaction) => {
    const related = getRelatedTransactions(transaction, state.transactions)
    setModalState({
      open: true,
      mode: 'edit',
      context: {
        type: transaction.type === 'transfer' ? 'transfer' : transaction.type,
        transactions: related,
      },
    })
  }

  const openDetailModal = (transaction) => {
    const related = getRelatedTransactions(transaction, state.transactions)
    setDetailState({
      open: true,
      transaction,
      related,
    })
  }

  const closeDetailModal = () => {
    setDetailState({
      open: false,
      transaction: null,
      related: [],
    })
  }

  const resetFilters = () => setFilters(createDefaultFilters())

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transactions"
        description="Track money in, money out, and transfers with filters, quick add, and detail modals."
        actions={
          <button
            type="button"
            className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
            onClick={openCreateModal}
          >
            + Add transaction
          </button>
        }
      />
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <TransactionFilters
          filters={filters}
          onChange={(next) => setFilters((prev) => ({ ...prev, ...next }))}
          onReset={resetFilters}
          accounts={state.accounts}
          categories={state.categories}
          parties={partyOptions}
          resultCount={sortedTransactions.length}
        />
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-0">
        <TransactionList
          transactions={sortedTransactions}
          categoriesMap={categoriesMap}
          partiesMap={partiesMap}
          accountsMap={accountsMap}
          onRowClick={openDetailModal}
          emptyMessage={
            filters.search || filters.categoryId !== 'all' || filters.type !== 'all'
              ? 'No results match the current filters.'
              : 'No transactions yet. Use “Add transaction” to record your first entry.'
          }
        />
      </section>

      {modalState.open ? (
        <TransactionModal
          isOpen={modalState.open}
          mode={modalState.mode}
          context={modalState.context}
          onClose={() =>
            setModalState({
              open: false,
              mode: 'add',
              context: null,
            })
          }
        />
      ) : null}

      {detailState.open && detailState.transaction ? (
        <TransactionDetailModal
          transaction={detailState.transaction}
          related={detailState.related}
          categoriesMap={categoriesMap}
          partiesMap={partiesMap}
          accountsMap={accountsMap}
          onClose={closeDetailModal}
          onEdit={() => {
            openEditModal(detailState.transaction)
            closeDetailModal()
          }}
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

const filterTransactions = (transactions, filters) => {
  const { startDate, endDate, type, categoryId, partyId, accountId, search } = filters
  const lowerSearch = search.trim().toLowerCase()

  return transactions.filter((txn) => {
    if (startDate && txn.date < startDate) return false
    if (endDate && txn.date > endDate) return false
    if (type !== 'all' && txn.type !== type) return false
    if (categoryId !== 'all' && txn.categoryId !== categoryId) return false
    if (partyId !== 'all' && txn.partyId !== partyId) return false
    if (
      accountId !== 'all' &&
      txn.accountId !== accountId &&
      txn.fromAccountId !== accountId &&
      txn.toAccountId !== accountId
    ) {
      return false
    }
    if (
      lowerSearch &&
      ![txn.description, txn.notes]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(lowerSearch))
    ) {
      return false
    }
    return true
  })
}

const getRelatedTransactions = (transaction, transactions = []) => {
  if (transaction.type !== 'transfer' || !transaction.transferId) {
    return [transaction]
  }
  return transactions.filter((txn) => txn.transferId === transaction.transferId)
}

export default TransactionsPage
