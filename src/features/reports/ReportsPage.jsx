import { useMemo, useState } from 'react'
import { formatDateInput } from '@/utils/date'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import { formatCurrency } from '@/utils/currency'
import {
  filterByDateRange,
  computeIncomeByCategory,
  computeExpensesByCategory,
  computeTopCustomers,
  computeTopProducts,
  computeAccountBalances,
  computeNetSummary,
} from '@/utils/reports'
import {
  exportTransactionsCSV,
  exportPartiesCSV,
  exportWorkItemsCSV,
  exportInventoryCSV,
  exportFullBackupJSON,
} from '@/utils/export'

const datePresets = [
  { id: 'today', label: 'Today', range: () => makeOffsetRange(0, 0) },
  { id: 'this_week', label: 'This Week', range: () => makeWeekRange(0) },
  { id: 'this_month', label: 'This Month', range: () => makeMonthRange(0) },
  { id: 'last_month', label: 'Last Month', range: () => makeMonthRange(-1) },
]

const ReportsPage = () => {
  const { state } = useAppContext()
  const activeParties = useMemo(
    () => state.parties.filter((party) => !party.isDeleted),
    [state.parties],
  )
  const activeProducts = useMemo(
    () => state.products.filter((product) => !product.isDeleted),
    [state.products],
  )
  const activeWorkItems = useMemo(
    () => state.workItems.filter((item) => !item.isDeleted),
    [state.workItems],
  )
  const [filters, setFilters] = useState(() => createDefaultFilters())

  const filteredTransactions = useMemo(
    () => filterByDateRange(state.transactions, filters.startDate, filters.endDate),
    [state.transactions, filters],
  )
  const filteredWorkItems = useMemo(
    () => filterByDateRange(activeWorkItems, filters.startDate, filters.endDate),
    [activeWorkItems, filters],
  )

  const summary = useMemo(
    () => computeNetSummary(filteredTransactions, filteredWorkItems),
    [filteredTransactions, filteredWorkItems],
  )

  const incomeByCategory = useMemo(
    () => computeIncomeByCategory(filteredTransactions),
    [filteredTransactions],
  )

  const expenseByCategory = useMemo(
    () => computeExpensesByCategory(filteredTransactions),
    [filteredTransactions],
  )

  const topCustomers = useMemo(
    () => computeTopCustomers(filteredTransactions, activeParties),
    [filteredTransactions, activeParties],
  )

  const topProducts = useMemo(
    () => computeTopProducts(activeProducts, state.stockMoves),
    [activeProducts, state.stockMoves],
  )

  const accountBalances = useMemo(
    () => computeAccountBalances(state.accounts, state.transactions),
    [state.accounts, state.transactions],
  )

  const updateDatePreset = (preset) => {
    const { start, end } = preset.range()
    setFilters((current) => ({ ...current, datePreset: preset.id, startDate: start, endDate: end }))
  }

  const handleDateChange = (field, value) => {
    setFilters((current) => ({ ...current, datePreset: 'custom', [field]: value }))
  }

  const exportHandlers = {
    transactions: () =>
      exportTransactionsCSV(state.transactions, state.categories, state.parties, state.accounts),
    parties: () => exportPartiesCSV(activeParties, state.transactions, state.workItems),
    workItems: () => exportWorkItemsCSV(activeWorkItems, activeParties, state.transactions),
    inventory: () =>
      exportInventoryCSV(activeProducts, state.stockMoves, state.categories, activeParties),
    backup: () => {
      const proceed = window.confirm(
        'Backups include sensitive data. For encrypted backups use Settings → Data Management. Continue with an unencrypted export?',
      )
      if (!proceed) return
      exportFullBackupJSON(state)
    },
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Date-filtered summaries, breakdowns, top customers/products, account balances, and exports."
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Date range</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {datePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                filters.datePreset === preset.id
                  ? 'border-brand-500 bg-brand-50 text-brand-600'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
              onClick={() => updateDatePreset(preset)}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
              filters.datePreset === 'custom'
                ? 'border-brand-500 bg-brand-50 text-brand-600'
                : 'border-slate-200 text-slate-600 hover:border-slate-300'
            }`}
            onClick={() => setFilters((current) => ({ ...current, datePreset: 'custom' }))}
          >
            Custom
          </button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-700">
            Start date
            <input
              type="date"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              value={filters.startDate}
              onChange={(event) => handleDateChange('startDate', event.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-700">
            End date
            <input
              type="date"
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              value={filters.endDate}
              onChange={(event) => handleDateChange('endDate', event.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Summary cards</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {[
              { label: 'Total Money In', value: summary.totalIncome },
              { label: 'Total Money Out', value: summary.totalExpense },
              { label: 'Net Profit', value: summary.netProfit },
              { label: 'Outstanding Receivables', value: summary.outstandingReceivables },
              { label: 'Outstanding Payables', value: summary.outstandingPayables },
            ].map((item) => (
              <li key={item.label} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-2">
                <span>{item.label}</span>
                <span className="font-semibold">{formatCurrency(item.value)}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Exports</h3>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button type="button" className="rounded-xl border border-slate-200 px-4 py-2 text-sm" onClick={exportHandlers.transactions}>
              Transactions CSV
            </button>
            <button type="button" className="rounded-xl border border-slate-200 px-4 py-2 text-sm" onClick={exportHandlers.parties}>
              Parties CSV
            </button>
            <button type="button" className="rounded-xl border border-slate-200 px-4 py-2 text-sm" onClick={exportHandlers.workItems}>
              Work Items CSV
            </button>
            <button type="button" className="rounded-xl border border-slate-200 px-4 py-2 text-sm" onClick={exportHandlers.inventory}>
              Inventory CSV
            </button>
            <button
              type="button"
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm"
              onClick={exportHandlers.backup}
            >
              Full Backup JSON
            </button>
          </div>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Income by category</h3>
        <CategoryBreakdown
          data={incomeByCategory}
          categories={state.categories}
          empty="No income in this range."
          total={summary.totalIncome}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Expenses by category</h3>
        <CategoryBreakdown
          data={expenseByCategory}
          categories={state.categories}
          empty="No expenses in this range."
          total={summary.totalExpense}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Top customers</h3>
          <TopList
            items={topCustomers}
            valueKey="total"
            formatValue={formatCurrency}
            empty="No customers yet."
          />
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">Top products</h3>
          <TopList
            items={topProducts}
            valueKey="quantity"
            formatValue={(value) => `${value} units`}
            empty="No product sales yet."
          />
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">Account balances</h3>
        {accountBalances.length === 0 ? (
          <p className="text-sm text-slate-500">No accounts found.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {accountBalances.map((account) => (
              <li key={account.id} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-2">
                <span>{account.name}</span>
                <span className="font-semibold">{formatCurrency(account.balance)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

const CategoryBreakdown = ({ data, categories, empty, total }) => {
  const categoryMap = categories.reduce((acc, category) => {
    acc[category.id] = category.name
    return acc
  }, {})
  const entries = Object.entries(data)
  if (!entries.length) {
    return <p className="mt-3 text-sm text-slate-500">{empty}</p>
  }
  return (
    <ul className="mt-3 space-y-2 text-sm text-slate-600">
      {entries.map(([categoryId, amount]) => (
        <li key={categoryId} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-2">
          <span>{categoryMap[categoryId] || 'Uncategorized'}</span>
          <span className="font-semibold">
            {formatCurrency(amount)}{' '}
            {total ? (
              <span className="text-xs text-slate-500">
                ({((amount / total) * 100).toFixed(1)}%)
              </span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  )
}

const TopList = ({ items, valueKey, formatValue, empty }) => {
  if (!items.length) {
    return <p className="mt-3 text-sm text-slate-500">{empty}</p>
  }
  return (
    <ul className="mt-3 space-y-2 text-sm text-slate-600">
      {items.map((item) => (
        <li key={item.name} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-2">
          <span>{item.name}</span>
          <span className="font-semibold">{formatValue(item[valueKey])}</span>
        </li>
      ))}
    </ul>
  )
}

const createDefaultFilters = () => {
  const preset = datePresets.find((item) => item.id === 'this_month')
  const { start, end } = preset.range()
  return {
    datePreset: 'this_month',
    startDate: start,
    endDate: end,
  }
}

const makeOffsetRange = (startOffset, endOffset) => {
  const today = new Date()
  const start = new Date(today)
  start.setDate(today.getDate() + startOffset)
  const end = new Date(today)
  end.setDate(today.getDate() + endOffset)
  return {
    start: formatDateInput(start),
    end: formatDateInput(end),
  }
}

const makeWeekRange = (offset = 0) => {
  const today = new Date()
  const day = today.getDay()
  const start = new Date(today)
  start.setDate(today.getDate() - day + offset * 7)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  return {
    start: formatDateInput(start),
    end: formatDateInput(end),
  }
}

const makeMonthRange = (offset = 0) => {
  const today = new Date()
  const start = new Date(today.getFullYear(), today.getMonth() + offset, 1)
  const end = new Date(today.getFullYear(), today.getMonth() + 1 + offset, 0)
  return {
    start: formatDateInput(start),
    end: formatDateInput(end),
  }
}

export default ReportsPage
