import { useEffect, useMemo, useState } from 'react'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'

const datePresets = [
  { id: 'today', label: 'Today', range: () => makeRange(0, 0) },
  { id: 'this_week', label: 'This Week', range: () => makeWeekRange(0) },
  { id: 'this_month', label: 'This Month', range: () => makeMonthRange(0) },
  { id: 'last_month', label: 'Last Month', range: () => makeMonthRange(-1) },
]

const TransactionFilters = ({
  filters,
  onChange,
  onReset,
  accounts,
  categories,
  parties,
  resultCount = 0,
}) => {
  const [searchValue, setSearchValue] = useState(filters.search)
  const debouncedSearch = useDebouncedValue(searchValue, 300)

  const activePreset = useMemo(() => {
    const preset = datePresets.find((item) => item.id === filters.datePreset)
    return preset?.id ?? 'custom'
  }, [filters.datePreset])

  const hasFiltersApplied = useMemo(() => {
    const base = ['all', '', null]
    return !(
      activePreset === 'this_month' &&
      base.includes(filters.type) &&
      base.includes(filters.categoryId) &&
      base.includes(filters.partyId) &&
      base.includes(filters.accountId) &&
      filters.search === ''
    )
  }, [filters, activePreset])

  useEffect(() => {
    setSearchValue(filters.search)
  }, [filters.search])

  useEffect(() => {
    if (debouncedSearch === filters.search) return
    onChange({ search: debouncedSearch })
  }, [debouncedSearch, filters.search, onChange])

  const handlePreset = (preset) => {
    const { start, end } = preset.range()
    onChange({
      datePreset: preset.id,
      startDate: start,
      endDate: end,
    })
  }

  const updateField = (field, value) => {
    onChange({ [field]: value })
  }

  const onDateChange = (field, value) => {
    onChange({
      datePreset: 'custom',
      [field]: value,
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {datePresets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => handlePreset(preset)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              activePreset === preset.id
                ? 'border-brand-500 bg-brand-50 text-brand-600'
                : 'border-slate-200 text-slate-500 hover:border-slate-300'
            }`}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            activePreset === 'custom'
              ? 'border-brand-500 bg-brand-50 text-brand-600'
              : 'border-slate-200 text-slate-500 hover:border-slate-300'
          }`}
          onClick={() =>
            onChange({
              datePreset: 'custom',
            })
          }
        >
          Custom
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Start date
          <input
            type="date"
            value={filters.startDate}
            onChange={(event) => onDateChange('startDate', event.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          End date
          <input
            type="date"
            value={filters.endDate}
            onChange={(event) => onDateChange('endDate', event.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Type
          <select
            value={filters.type}
            onChange={(event) => updateField('type', event.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          >
            <option value="all">All</option>
            <option value="income">Money In</option>
            <option value="expense">Money Out</option>
            <option value="transfer">Transfer</option>
            <option value="payment">Payment</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Category
          <select
            value={filters.categoryId}
            onChange={(event) => updateField('categoryId', event.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          >
            <option value="all">All</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Party
          <select
            value={filters.partyId}
            onChange={(event) => updateField('partyId', event.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          >
            <option value="all">All</option>
            {parties.map((party) => (
              <option key={party.id} value={party.id}>
                {party.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Account
          <select
            value={filters.accountId}
            onChange={(event) => updateField('accountId', event.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          >
            <option value="all">All</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
        </label>
        <label className="md:col-span-2 lg:col-span-3 flex flex-col gap-1 text-sm font-medium text-slate-700">
          Search description
          <input
            type="text"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search description or notes"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <p>
          Showing <strong>{resultCount}</strong> entries from <strong>{filters.startDate || 'start'}</strong> to{' '}
          <strong>{filters.endDate || 'present'}</strong>
        </p>
        {hasFiltersApplied ? (
          <button
            type="button"
            className="text-brand-600 underline"
            onClick={onReset}
          >
            Clear filters
          </button>
        ) : null}
      </div>
    </div>
  )
}

const makeRange = (startOffset, endOffset) => {
  const today = new Date()
  const start = new Date(today)
  start.setDate(today.getDate() + startOffset)
  const end = new Date(today)
  end.setDate(today.getDate() + endOffset)
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  }
}

const makeWeekRange = (offsetWeeks = 0) => {
  const today = new Date()
  const day = today.getDay()
  const diffToMonday = day === 0 ? -6 : 1 - day
  const start = new Date(today)
  start.setDate(today.getDate() + diffToMonday + offsetWeeks * 7)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  }
}

const makeMonthRange = (offsetMonths = 0) => {
  const today = new Date()
  const start = new Date(today.getFullYear(), today.getMonth() + offsetMonths, 1)
  const end = new Date(today.getFullYear(), today.getMonth() + offsetMonths + 1, 0)
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  }
}

export default TransactionFilters
