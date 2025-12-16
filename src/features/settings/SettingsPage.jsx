import { useMemo, useState } from 'react'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import { ACTIONS, TEMPLATE_TYPES } from '@/app/constants'
import { formatCurrency } from '@/utils/currency'

const ACCOUNT_TYPES = [
  { id: 'cash', label: 'Cash' },
  { id: 'momo', label: 'MoMo' },
  { id: 'bank', label: 'Bank' },
  { id: 'other', label: 'Other' },
]

const CATEGORY_TYPES = [
  { id: 'income', label: 'Income' },
  { id: 'expense', label: 'Expense' },
]

const templateOptions = [
  { id: TEMPLATE_TYPES.trader, label: 'Trader (Inventory enabled)' },
  { id: TEMPLATE_TYPES.tailor, label: 'Tailor' },
  { id: TEMPLATE_TYPES.service, label: 'Service Provider' },
]

const getDefaultAccountForm = () => ({ id: null, name: '', type: ACCOUNT_TYPES[0].id })
const getDefaultCategoryForm = () => ({ id: null, name: '', type: CATEGORY_TYPES[0].id })

const SettingsPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Update workspace information, manage accounts & categories, and prepare for data tools."
      />
      <BusinessInfoCard />
      <AccountsSection />
      <CategoriesSection />
      <DataManagementSection />
    </div>
  )
}

const BusinessInfoCard = () => {
  const { state, dispatch } = useAppContext()
  const [businessName, setBusinessName] = useState(state.settings.businessName)

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!businessName.trim()) {
      return
    }
    const nextName = businessName.trim()
    dispatch({
      type: ACTIONS.UPDATE_SETTINGS,
      payload: { businessName: nextName },
    })
    setBusinessName(nextName)
  }

  const handleTemplateChange = (event) => {
    const nextTemplate = event.target.value
    if (nextTemplate === state.settings.templateType) return

    const confirmed = window.confirm(
      'Changing the template can hide modules or alter workflows. Continue?',
    )
    if (!confirmed) return

    dispatch({
      type: ACTIONS.UPDATE_SETTINGS,
      payload: {
        templateType: nextTemplate,
        inventoryEnabled: nextTemplate === TEMPLATE_TYPES.trader,
      },
    })
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Business info</h3>
          <p className="text-sm text-slate-500">
            Manage the workspace identity, template selection, and currency (fixed to Ghana Cedi).
          </p>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">
          {formatCurrency(0)}
        </p>
      </div>
      <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Business name
          <input
            type="text"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={businessName}
            onChange={(event) => setBusinessName(event.target.value)}
            placeholder="e.g., Ama’s Boutique"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Template type
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={state.settings.templateType}
            onChange={handleTemplateChange}
          >
            {templateOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <div className="text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Currency</p>
          <p>All balances are stored in Ghana Cedi (₵).</p>
        </div>
        <div className="text-sm text-slate-600">
          <p className="font-semibold text-slate-900">Inventory module</p>
          <p>{state.settings.inventoryEnabled ? 'Enabled' : 'Hidden for this template'}</p>
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="inline-flex rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
          >
            Save business info
          </button>
        </div>
      </form>
    </section>
  )
}

const AccountsSection = () => {
  const { state, dispatch } = useAppContext()
  const [form, setForm] = useState(() => getDefaultAccountForm())
  const [error, setError] = useState('')
  const isEditing = Boolean(form.id)

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.name.trim()) {
      setError('Account name is required')
      return
    }
    dispatch({
      type: ACTIONS.UPSERT_ACCOUNT,
      payload: {
        id: form.id,
        name: form.name.trim(),
        type: form.type,
      },
    })
    setForm(getDefaultAccountForm())
    setError('')
  }

  const handleEdit = (account) => {
    setForm({
      id: account.id,
      name: account.name,
      type: account.type,
    })
    setError('')
  }

  const handleDelete = (account) => {
    if (isAccountInUse(account.id, state.transactions)) {
      window.alert('Cannot delete account that has transactions.')
      return
    }
    dispatch({ type: ACTIONS.DELETE_ACCOUNT, payload: account.id })
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Accounts</h3>
          <p className="text-sm text-slate-500">
            Add Cash, MoMo, Bank, or Other accounts. Transactions will reference these accounts.
          </p>
        </div>
        {isEditing ? (
          <button
            type="button"
            className="text-sm text-brand-600 underline"
            onClick={() => setForm(getDefaultAccountForm())}
          >
            Cancel edit
          </button>
        ) : null}
      </div>
      <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Account name
          <input
            type="text"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            placeholder="e.g., Cash Till"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Account type
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.type}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                type: event.target.value,
              }))
            }
          >
            {ACCOUNT_TYPES.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {error ? <p className="text-sm text-rose-500">{error}</p> : null}
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="inline-flex rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            {isEditing ? 'Update account' : 'Add account'}
          </button>
        </div>
      </form>
      <ul className="mt-6 divide-y divide-slate-100">
        {state.accounts.map((account) => (
          <li key={account.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">{account.name}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{account.type}</p>
            </div>
            <div className="flex gap-2 text-sm">
              <button
                type="button"
                className="rounded-full border border-slate-200 px-3 py-1 text-slate-600"
                onClick={() => handleEdit(account)}
              >
                Edit
              </button>
              <button
                type="button"
                className="rounded-full border border-rose-200 px-3 py-1 text-rose-600"
                onClick={() => handleDelete(account)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
        {state.accounts.length === 0 ? (
          <li className="py-4 text-sm text-slate-500">No accounts yet.</li>
        ) : null}
      </ul>
    </section>
  )
}

const CategoriesSection = () => {
  const { state, dispatch } = useAppContext()
  const [form, setForm] = useState(() => getDefaultCategoryForm())
  const [error, setError] = useState('')
  const isEditing = Boolean(form.id)

  const groupedCategories = useMemo(
    () => ({
      income: state.categories.filter((category) => category.type === 'income'),
      expense: state.categories.filter((category) => category.type === 'expense'),
    }),
    [state.categories],
  )

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.name.trim()) {
      setError('Category name is required')
      return
    }
    dispatch({
      type: ACTIONS.UPSERT_CATEGORY,
      payload: {
        id: form.id,
        name: form.name.trim(),
        type: form.type,
      },
    })
    setForm(getDefaultCategoryForm())
    setError('')
  }

  const handleEdit = (category) => {
    setForm({
      id: category.id,
      name: category.name,
      type: category.type,
    })
    setError('')
  }

  const handleDelete = (category) => {
    if (isCategoryInUse(category.id, state.transactions)) {
      window.alert('Cannot delete category that is used by transactions.')
      return
    }
    dispatch({ type: ACTIONS.DELETE_CATEGORY, payload: category.id })
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Categories</h3>
          <p className="text-sm text-slate-500">
            Organize income and expense buckets. Transactions reference these categories.
          </p>
        </div>
        {isEditing ? (
          <button
            type="button"
            className="text-sm text-brand-600 underline"
            onClick={() => setForm(getDefaultCategoryForm())}
          >
            Cancel edit
          </button>
        ) : null}
      </div>
      <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Category name
          <input
            type="text"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                name: event.target.value,
              }))
            }
            placeholder="e.g., Supplies"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Category type
          <select
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={form.type}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                type: event.target.value,
              }))
            }
          >
            {CATEGORY_TYPES.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {error ? <p className="text-sm text-rose-500">{error}</p> : null}
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="inline-flex rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            {isEditing ? 'Update category' : 'Add category'}
          </button>
        </div>
      </form>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <CategoryList
          title="Income"
          items={groupedCategories.income}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
        <CategoryList
          title="Expenses"
          items={groupedCategories.expense}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </section>
  )
}

const CategoryList = ({ title, items, onEdit, onDelete }) => {
  return (
    <div className="rounded-xl border border-slate-100 p-4">
      <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm text-slate-600">
        {items.length === 0 ? (
          <li className="text-slate-400">No categories yet.</li>
        ) : (
          items.map((item) => (
            <li key={item.id} className="flex items-center justify-between">
              <span>{item.name}</span>
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  className="rounded-full border border-slate-200 px-2 py-0.5 text-slate-600"
                  onClick={() => onEdit(item)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="rounded-full border border-rose-200 px-2 py-0.5 text-rose-600"
                  onClick={() => onDelete(item)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}

const DataManagementSection = () => {
  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-5">
      <h3 className="text-base font-semibold text-slate-900">Data management</h3>
      <p className="text-sm text-slate-500">
        Export backup, import/restore, load demo data, and reset flows will come online later milestones.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {['Export backup', 'Import backup', 'Load demo data', 'Reset workspace'].map((label) => (
          <button
            key={label}
            type="button"
            disabled
            className="rounded-xl border border-slate-200 px-4 py-2 text-left text-sm text-slate-400"
          >
            {label} (coming soon)
          </button>
        ))}
      </div>
    </section>
  )
}

const isAccountInUse = (accountId, transactions = []) =>
  transactions.some(
    (txn) =>
      txn.accountId === accountId ||
      txn.fromAccountId === accountId ||
      txn.toAccountId === accountId,
  )

const isCategoryInUse = (categoryId, transactions = []) =>
  transactions.some((txn) => txn.categoryId === categoryId)

export default SettingsPage
