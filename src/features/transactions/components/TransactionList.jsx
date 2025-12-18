import { useEffect, useRef, useState } from 'react'
import { formatCurrency } from '@/utils/currency'
import { formatDate } from '@/utils/date'

const TransactionList = ({
  transactions,
  categoriesMap,
  partiesMap,
  accountsMap,
  onRowClick,
  emptyMessage,
}) => {
  if (!transactions.length) {
    return (
      <div className="p-6 text-center text-sm text-slate-500">
        <p>{emptyMessage}</p>
      </div>
    )
  }

  if (transactions.length > 100) {
    return (
      <VirtualizedTransactionList
        transactions={transactions}
        categoriesMap={categoriesMap}
        partiesMap={partiesMap}
        accountsMap={accountsMap}
        onRowClick={onRowClick}
      />
    )
  }

  return (
    <div className="overflow-hidden">
      <div className="hidden md:block">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Party</th>
              <th className="px-4 py-3">Account</th>
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {transactions.map((transaction) => (
              <tr
                key={transaction.id}
                className="cursor-pointer transition hover:bg-brand-50/40"
                onClick={() => onRowClick(transaction)}
              >
                <td className="px-4 py-3 text-sm text-slate-600">
                  {formatDate(transaction.date)}
                </td>
                <td className="px-4 py-3">
                  <div className="text-sm font-semibold text-slate-900">
                    {transaction.description || 'No description'}
                  </div>
                  <div className="text-xs uppercase tracking-[0.3em] text-slate-400">
                    {transaction.type}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {transaction.categoryId ? categoriesMap[transaction.categoryId]?.name : '—'}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {transaction.partyId ? partiesMap[transaction.partyId]?.name : '—'}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {deriveAccountLabel(transaction, accountsMap)}
                </td>
                <td className="px-4 py-3 text-right text-sm font-semibold">
                  <span className={amountColor(transaction)}>
                    {formatCurrency(transaction.amount)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden">
        <ul className="divide-y divide-slate-100">
          {transactions.map((transaction) => (
            <li key={transaction.id}>
              <button
                type="button"
                className="w-full text-left"
                onClick={() => onRowClick(transaction)}
              >
                <div className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {transaction.description || 'No description'}
                    </p>
                    <p className="text-xs text-slate-500">{formatDate(transaction.date)}</p>
                  </div>
                  <p className={`text-sm font-semibold ${amountColor(transaction)}`}>
                    {formatCurrency(transaction.amount)}
                  </p>
                </div>
                <div className="px-4 pb-3 text-xs text-slate-500">
                  {transaction.categoryId ? categoriesMap[transaction.categoryId]?.name : 'No category'}
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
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

const deriveAccountLabel = (transaction, accountsMap) => {
  if (transaction.type === 'transfer') {
    if (transaction.fromAccountId && transaction.direction === 'out') {
      const from = accountsMap[transaction.fromAccountId]?.name || 'Unknown account'
      const to = accountsMap[transaction.toAccountId]?.name || 'Unknown account'
      return `${from} → ${to}`
    }
    if (transaction.toAccountId && transaction.direction === 'in') {
      const from = accountsMap[transaction.fromAccountId]?.name || 'Unknown account'
      const to = accountsMap[transaction.toAccountId]?.name || 'Unknown account'
      return `${from} → ${to}`
    }
  }
  if (transaction.accountId && accountsMap[transaction.accountId]) {
    return accountsMap[transaction.accountId].name
  }
  return '—'
}

export default TransactionList

const VIRTUAL_ROW_HEIGHT = 78

const VirtualizedTransactionList = ({
  transactions,
  categoriesMap,
  partiesMap,
  accountsMap,
  onRowClick,
}) => {
  const containerRef = useRef(null)
  const [containerHeight, setContainerHeight] = useState(480)
  const [scrollTop, setScrollTop] = useState(0)

  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        setContainerHeight(containerRef.current.clientHeight)
      }
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const handleScroll = (event) => {
    setScrollTop(event.currentTarget.scrollTop)
  }

  const overscan = 4
  const visibleCount = Math.ceil(containerHeight / VIRTUAL_ROW_HEIGHT) + overscan
  const startIndex = Math.max(0, Math.floor(scrollTop / VIRTUAL_ROW_HEIGHT) - overscan)
  const endIndex = Math.min(transactions.length, startIndex + visibleCount)
  const offsetY = startIndex * VIRTUAL_ROW_HEIGHT
  const visibleItems = transactions.slice(startIndex, endIndex)

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="max-h-[520px] overflow-y-auto"
      aria-label="Transactions list"
    >
      <div style={{ height: transactions.length * VIRTUAL_ROW_HEIGHT, position: 'relative' }}>
        <div style={{ transform: `translateY(${offsetY}px)` }}>
          {visibleItems.map((transaction) => (
            <div key={transaction.id} className="h-[78px] px-2">
              <button
                type="button"
                className="flex h-full w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 text-left text-sm shadow-sm transition hover:border-brand-200"
                onClick={() => onRowClick(transaction)}
              >
                <div className="overflow-hidden pr-4">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {transaction.description || 'No description'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(transaction.date)} ·{' '}
                    {transaction.categoryId ? categoriesMap[transaction.categoryId]?.name : 'No category'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {transaction.partyId ? partiesMap[transaction.partyId]?.name : 'No party'}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-semibold ${amountColor(transaction)}`}>
                    {formatCurrency(transaction.amount)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {deriveAccountLabel(transaction, accountsMap)}
                  </p>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
