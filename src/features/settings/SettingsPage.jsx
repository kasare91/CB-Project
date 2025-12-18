import { useEffect, useMemo, useRef, useState } from 'react'
import PageHeader from '@/components/common/PageHeader'
import { useAppContext } from '@/app/AppProvider'
import { ACTIONS, TEMPLATE_TYPES, STORAGE_KEY } from '@/app/constants'
import { formatCurrency } from '@/utils/currency'
import { exportFullBackupJSON } from '@/utils/export'
import { mergeBackup, replaceBackup, validateBackupJSON } from '@/utils/import'
import { useToast } from '@/components/common/ToastProvider'
import { decryptBackupPayload, hashPin, verifyPinHash, generateSalt } from '@/utils/security'

const ROLLBACK_STORAGE_KEY = 'mbcash_v1_rollback'
const MAX_BACKUP_SIZE_BYTES = 5 * 1024 * 1024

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

const getDefaultAccountForm = () => ({
  id: null,
  name: '',
  type: ACCOUNT_TYPES[0].id,
  initialBalance: 0,
})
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
      <SecuritySection />
      <PrivacySection />
    </div>
  )
}

const BusinessInfoCard = () => {
  const { state, dispatch } = useAppContext()
  const [businessName, setBusinessName] = useState(state.settings.businessName)
  const { showToast } = useToast()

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
    showToast({ type: 'success', title: 'Business info saved' })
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
  const { showToast } = useToast()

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
        initialBalance: Number(form.initialBalance ?? 0),
      },
    })
    setForm(getDefaultAccountForm())
    setError('')
    showToast({ type: 'success', title: isEditing ? 'Account updated' : 'Account added' })
  }

  const handleEdit = (account) => {
    setForm({
      id: account.id,
      name: account.name,
      type: account.type,
      initialBalance: Number(account.initialBalance ?? 0),
    })
    setError('')
  }

  const handleDelete = (account) => {
    if (isAccountInUse(account.id, state.transactions)) {
      window.alert('Cannot delete account that has transactions.')
      return
    }
    dispatch({ type: ACTIONS.DELETE_ACCOUNT, payload: account.id })
    showToast({ type: 'success', title: 'Account deleted' })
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
  const { showToast } = useToast()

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
    showToast({ type: 'success', title: isEditing ? 'Category updated' : 'Category added' })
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
    showToast({ type: 'success', title: 'Category deleted' })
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
  const { state, dispatch } = useAppContext()
  const securitySettings = state.settings?.security || {}
  const fileInputRef = useRef(null)
  const [importError, setImportError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [exportError, setExportError] = useState('')
  const [importPassphrase, setImportPassphrase] = useState('')
  const [importPassphraseError, setImportPassphraseError] = useState('')
  const [importModal, setImportModal] = useState({
    open: false,
    payload: null,
    summary: null,
    metadata: null,
    fileName: '',
  })
  const [exportModal, setExportModal] = useState({
    open: false,
    encrypt: securitySettings.exportsEncryptedByDefault !== false,
    passphrase: '',
    confirmPassphrase: '',
  })
  const [encryptedPrompt, setEncryptedPrompt] = useState({
    open: false,
    payload: null,
    fileName: '',
    fileSize: 0,
  })
  const [isImporting, setIsImporting] = useState(false)
  const [clearModal, setClearModal] = useState({
    open: false,
    step: 'confirm',
  })
  const [clearInput, setClearInput] = useState('')
  const [clearError, setClearError] = useState('')
  const [rollbackAvailable, setRollbackAvailable] = useState(() => {
    try {
      return Boolean(window.localStorage.getItem(ROLLBACK_STORAGE_KEY))
    } catch {
      return false
    }
  })
  const { showToast } = useToast()

  useEffect(() => {
    setExportModal((current) => {
      if (current.open) return current
      return {
        ...current,
        encrypt: securitySettings.exportsEncryptedByDefault !== false,
      }
    })
  }, [securitySettings.exportsEncryptedByDefault])

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const closeImportModal = () => {
    setImportModal({
      open: false,
      payload: null,
      summary: null,
      metadata: null,
      fileName: '',
    })
    setImportError('')
    setStatusMessage('')
    setIsImporting(false)
    resetFileInput()
  }

  const closeEncryptedPrompt = () => {
    setEncryptedPrompt({
      open: false,
      payload: null,
      fileName: '',
      fileSize: 0,
    })
    setImportPassphrase('')
    setImportPassphraseError('')
    resetFileInput()
  }

  const closeExportModal = () => {
    setExportModal((current) => ({
      ...current,
      open: false,
      passphrase: '',
      confirmPassphrase: '',
    }))
    setExportError('')
  }

  const openExportModal = () => {
    setExportModal({
      open: true,
      encrypt: securitySettings.exportsEncryptedByDefault !== false,
      passphrase: '',
      confirmPassphrase: '',
    })
    setExportError('')
  }

  const saveRollbackSnapshot = () => {
    try {
      window.localStorage.setItem(ROLLBACK_STORAGE_KEY, JSON.stringify(state))
      setRollbackAvailable(true)
    } catch (error) {
      console.error('Failed to save rollback snapshot', error)
    }
  }

  const restoreRollbackSnapshot = () => {
    try {
      const raw = window.localStorage.getItem(ROLLBACK_STORAGE_KEY)
      if (!raw) {
        showToast({ type: 'info', title: 'No rollback snapshot available' })
        return
      }
      const parsed = JSON.parse(raw)
      dispatch({ type: ACTIONS.IMPORT_STATE, payload: parsed })
      showToast({ type: 'success', title: 'Rollback snapshot restored' })
      window.localStorage.removeItem(ROLLBACK_STORAGE_KEY)
      setRollbackAvailable(false)
    } catch (error) {
      console.error('Failed to restore rollback snapshot', error)
      setImportError('Could not restore snapshot. The stored data may be corrupted.')
    }
  }

  const prepareImportModal = (parsedState, file) => {
    const validation = validateBackupJSON(parsedState, {
      fileSizeBytes: file?.size,
      maxFileSizeBytes: MAX_BACKUP_SIZE_BYTES,
    })
    if (!validation.valid) {
      setImportError(validation.errors.join(' '))
      return
    }
    const summary = buildBackupSummary(validation.state)
    const metadata = {
      exportedAt:
        validation.backupMetadata?.exportedAt ||
        validation.state.metadata?.lastSavedAt ||
        null,
      appVersion:
        validation.backupMetadata?.appVersion ||
        validation.state.settings?.appVersion ||
        null,
      dataVersion: validation.state.metadata?.dataVersion ?? null,
    }
    setImportModal({
      open: true,
      payload: validation.state,
      summary,
      metadata,
      fileName: file?.name || 'backup.json',
    })
    setImportError('')
  }

  const handleEncryptedImport = async () => {
    if (!encryptedPrompt.payload) return
    if (!importPassphrase.trim()) {
      setImportPassphraseError('Enter the passphrase used to encrypt this backup.')
      return
    }
    try {
      const decrypted = await decryptBackupPayload(encryptedPrompt.payload, importPassphrase.trim())
      prepareImportModal(decrypted, {
        name: encryptedPrompt.fileName,
        size: encryptedPrompt.fileSize,
      })
      closeEncryptedPrompt()
    } catch (error) {
      console.error('Failed to decrypt backup', error)
      setImportPassphraseError('Incorrect passphrase or unsupported file.')
    }
  }

  const handleExportSubmit = async () => {
    if (exportModal.encrypt) {
      if (!exportModal.passphrase || exportModal.passphrase.length < 6) {
        setExportError('Passphrase must be at least 6 characters.')
        return
      }
      if (exportModal.passphrase !== exportModal.confirmPassphrase) {
        setExportError('Passphrases do not match.')
        return
      }
    }
    try {
      await exportFullBackupJSON(state, {
        encrypt: exportModal.encrypt,
        passphrase: exportModal.passphrase,
      })
      showToast({
        type: 'success',
        title: exportModal.encrypt ? 'Encrypted backup exported' : 'Backup exported',
      })
      closeExportModal()
    } catch (error) {
      console.error('Failed to export backup', error)
      setExportError('Export failed. Ensure your browser supports encryption.')
    }
  }

  const handleImportClick = () => {
    setImportError('')
    setImportPassphraseError('')
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result)
        if (parsed?.encrypted) {
          setEncryptedPrompt({
            open: true,
            payload: parsed,
            fileName: file.name,
            fileSize: file.size,
          })
          setImportError('')
          setImportPassphrase('')
          setImportPassphraseError('')
          return
        }
        prepareImportModal(parsed, file)
      } catch (error) {
        console.error('Failed to parse backup JSON', error)
        setImportError('Could not parse the selected file. Please select a valid backup JSON.')
      } finally {
        resetFileInput()
      }
    }
    reader.onerror = () => {
      setImportError('Failed to read the selected file.')
      resetFileInput()
    }
    reader.readAsText(file)
  }

  const startImport = (mode) => {
    if (!importModal.payload) return
    setIsImporting(true)
    setImportError('')
    try {
      saveRollbackSnapshot()
      const nextState =
        mode === 'merge'
          ? mergeBackup(state, importModal.payload)
          : replaceBackup(importModal.payload)
      dispatch({
        type: ACTIONS.IMPORT_STATE,
        payload: nextState,
      })
      showToast({
        type: 'success',
        title: mode === 'merge' ? 'Backup merged' : 'Backup restored',
      })
      setStatusMessage('Import completed. Reloading workspace...')
      window.setTimeout(() => {
        window.location.reload()
      }, 800)
    } catch (error) {
      console.error('Import failed', error)
      setImportError('Import failed. Please verify the file and try again.')
      setIsImporting(false)
    }
  }

  const openClearModal = () => {
    setClearModal({ open: true, step: 'confirm' })
    setClearInput('')
    setClearError('')
  }

  const closeClearModal = () => {
    setClearModal({ open: false, step: 'confirm' })
    setClearInput('')
    setClearError('')
  }

  const proceedClearStep = () => {
    setClearModal({ open: true, step: 'final' })
    setClearInput('')
    setClearError('')
  }

  const handleClearAll = () => {
    if (clearInput !== 'DELETE') {
      setClearError('Type DELETE to confirm.')
      return
    }
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.error('Failed to clear localStorage', error)
    }
    dispatch({ type: ACTIONS.RESET_STATE })
    showToast({ type: 'success', title: 'Workspace cleared' })
    window.location.reload()
  }

  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-5">
      <h3 className="text-base font-semibold text-slate-900">Data management</h3>
      <p className="text-sm text-slate-500">
        Export a backup, import/restore from JSON, or reset the workspace. Keep separate copies of critical data.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          className="rounded-xl border border-slate-200 px-4 py-2 text-left text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
          onClick={openExportModal}
        >
          Export backup (JSON)
        </button>
        <button
          type="button"
          className="rounded-xl border border-slate-200 px-4 py-2 text-left text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
          onClick={handleImportClick}
        >
          Import backup (JSON)
        </button>
        <button
          type="button"
          disabled
          className="rounded-xl border border-slate-200 px-4 py-2 text-left text-sm text-slate-400"
        >
          Load demo data (coming soon)
        </button>
        <button
          type="button"
          className="rounded-xl border border-rose-200 px-4 py-2 text-left text-sm font-semibold text-rose-600 transition hover:border-rose-300"
          onClick={openClearModal}
        >
          Clear all data
        </button>
      </div>
      {rollbackAvailable ? (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-semibold">Rollback snapshot saved.</p>
          <p>
            A snapshot was created before the last import. Restore it if something looks wrong after the
            import.
          </p>
          <button
            type="button"
            className="mt-2 inline-flex rounded-full border border-amber-400 px-3 py-1 text-xs font-semibold text-amber-900 transition hover:border-amber-500"
            onClick={restoreRollbackSnapshot}
          >
            Restore previous snapshot
          </button>
        </div>
      ) : null}
      {importError ? <p className="mt-3 text-sm text-rose-600">{importError}</p> : null}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleFileChange}
      />
      {importModal.open ? (
        <ImportBackupModal
          fileName={importModal.fileName}
          metadata={importModal.metadata}
          summary={importModal.summary}
          statusMessage={statusMessage}
          isImporting={isImporting}
          onClose={closeImportModal}
          onSelectMode={startImport}
        />
      ) : null}
      {exportModal.open ? (
        <BackupExportModal
          encrypt={exportModal.encrypt}
          passphrase={exportModal.passphrase}
          confirmPassphrase={exportModal.confirmPassphrase}
          error={exportError}
          onClose={closeExportModal}
          onToggleEncrypt={(encrypt) =>
            setExportModal((current) => ({
              ...current,
              encrypt,
            }))
          }
          onChangePassphrase={(value) =>
            setExportModal((current) => ({
              ...current,
              passphrase: value,
            }))
          }
          onChangeConfirm={(value) =>
            setExportModal((current) => ({
              ...current,
              confirmPassphrase: value,
            }))
          }
          onSubmit={handleExportSubmit}
        />
      ) : null}
      {encryptedPrompt.open ? (
        <EncryptedImportModal
          fileName={encryptedPrompt.fileName}
          onClose={closeEncryptedPrompt}
          passphrase={importPassphrase}
          error={importPassphraseError}
          onChange={(value) => {
            setImportPassphrase(value)
            setImportPassphraseError('')
          }}
          onSubmit={handleEncryptedImport}
        />
      ) : null}
      {clearModal.open ? (
        <ClearDataModal
          step={clearModal.step}
          value={clearInput}
          error={clearError}
          onClose={closeClearModal}
          onProceed={proceedClearStep}
          onChange={(event) => {
            setClearInput(event.target.value)
            setClearError('')
          }}
          onConfirm={handleClearAll}
        />
      ) : null}
    </section>
  )
}

const ImportBackupModal = ({
  fileName,
  metadata,
  summary,
  statusMessage,
  isImporting,
  onClose,
  onSelectMode,
}) => (
  <ModalContainer title="Import backup" onClose={onClose}>
    <p className="text-sm text-slate-600">
      {fileName ? `Selected file: ${fileName}` : 'Review the backup details before importing.'}
    </p>
    <dl className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
      {metadata?.exportedAt ? (
        <div>
          <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">Exported on</dt>
          <dd className="mt-1 text-slate-900">{new Date(metadata.exportedAt).toLocaleString()}</dd>
        </div>
      ) : null}
      {metadata?.appVersion ? (
        <div>
          <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">App version</dt>
          <dd className="mt-1 text-slate-900">{metadata.appVersion}</dd>
        </div>
      ) : null}
      {metadata?.dataVersion ? (
        <div>
          <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">Data version</dt>
          <dd className="mt-1 text-slate-900">{metadata.dataVersion}</dd>
        </div>
      ) : null}
    </dl>
    <ul className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
      {Object.entries(summary || {})
        .filter(([, value]) => typeof value === 'number')
        .map(([key, value]) => (
          <li key={key} className="rounded-xl border border-slate-200 px-3 py-2">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
              {formatSummaryLabel(key)}
            </p>
            <p className="mt-1 text-base font-semibold text-slate-900">{value}</p>
          </li>
        ))}
    </ul>
    <div className="mt-4 grid gap-3 text-sm text-slate-600 border-t border-slate-100 pt-4 sm:grid-cols-2">
      {summary?.transactionRange ? (
        <div className="rounded-xl border border-slate-200 px-3 py-2">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Transactions date range</p>
          <p className="mt-1 font-semibold text-slate-900">
            {summary.transactionRange.earliest} → {summary.transactionRange.latest}
          </p>
        </div>
      ) : null}
      {summary?.workItemRange ? (
        <div className="rounded-xl border border-slate-200 px-3 py-2">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Work items date range</p>
          <p className="mt-1 font-semibold text-slate-900">
            {summary.workItemRange.earliest} → {summary.workItemRange.latest}
          </p>
        </div>
      ) : null}
    </div>
    <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
      Importing will modify your current data. Merge adds new records without touching existing data. Replace wipes the current workspace and loads the backup.
    </p>
    {statusMessage ? (
      <p className="mt-3 text-sm font-semibold text-emerald-600">{statusMessage}</p>
    ) : null}
    <div className="mt-5 flex flex-wrap gap-3">
      <button
        type="button"
        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
        onClick={onClose}
        disabled={isImporting}
      >
        Cancel
      </button>
      <button
        type="button"
        className="rounded-full border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:border-emerald-300"
        onClick={() => onSelectMode('merge')}
        disabled={isImporting}
      >
        {isImporting ? 'Merging...' : 'Merge data'}
      </button>
      <button
        type="button"
        className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:border-rose-300"
        onClick={() => onSelectMode('replace')}
        disabled={isImporting}
      >
        {isImporting ? 'Replacing...' : 'Replace workspace'}
      </button>
    </div>
  </ModalContainer>
)

const BackupExportModal = ({
  encrypt,
  passphrase,
  confirmPassphrase,
  error,
  onClose,
  onToggleEncrypt,
  onChangePassphrase,
  onChangeConfirm,
  onSubmit,
}) => (
  <ModalContainer title="Export backup" onClose={onClose}>
    <p className="text-sm text-slate-600">
      Backups include every transaction, party, and note in this workspace. Encrypting the file protects
      your data if the file is lost or stolen.
    </p>
    <label className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
      <input
        type="checkbox"
        checked={encrypt}
        onChange={(event) => onToggleEncrypt(event.target.checked)}
        className="rounded border-slate-300 text-brand-600 focus:ring-brand-200"
      />
      Encrypt backup (recommended)
    </label>
    {encrypt ? (
      <div className="mt-3 space-y-3">
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Passphrase
          <input
            type="password"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={passphrase}
            onChange={(event) => onChangePassphrase(event.target.value)}
            placeholder="At least 6 characters"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Confirm passphrase
          <input
            type="password"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            value={confirmPassphrase}
            onChange={(event) => onChangeConfirm(event.target.value)}
          />
        </label>
      </div>
    ) : (
      <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Exporting without encryption means anyone with this file can read your business data. Store it in a
        safe location and delete it when no longer needed.
      </p>
    )}
    {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
    <div className="mt-6 flex justify-end gap-3">
      <button
        type="button"
        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
        onClick={onClose}
      >
        Cancel
      </button>
      <button
        type="button"
        className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        onClick={onSubmit}
      >
        Export backup
      </button>
    </div>
  </ModalContainer>
)

const EncryptedImportModal = ({ fileName, passphrase, error, onClose, onChange, onSubmit }) => (
  <ModalContainer title="Decrypt backup" onClose={onClose}>
    <p className="text-sm text-slate-600">
      {fileName
        ? `${fileName} is encrypted. Enter the passphrase used during export to continue.`
        : 'This backup is encrypted. Enter the passphrase used during export.'}
    </p>
    <label className="mt-4 flex flex-col gap-1 text-sm font-medium text-slate-700">
      Passphrase
      <input
        type="password"
        value={passphrase}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
        placeholder="Enter passphrase"
      />
    </label>
    {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
    <div className="mt-6 flex justify-end gap-3">
      <button
        type="button"
        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
        onClick={onClose}
      >
        Cancel
      </button>
      <button
        type="button"
        className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        onClick={onSubmit}
      >
        Decrypt
      </button>
    </div>
  </ModalContainer>
)

const SecuritySection = () => {
  const { state, dispatch, security: securityContext } = useAppContext()
  const securitySettings = state.settings?.security || {}
  const { showToast } = useToast()
  const [enableForm, setEnableForm] = useState({
    pin: '',
    confirmPin: '',
    autoLock: securitySettings.autoLockMinutes || 2,
  })
  const [changeForm, setChangeForm] = useState({
    current: '',
    next: '',
    confirm: '',
  })
  const [disablePin, setDisablePin] = useState('')
  const [enableError, setEnableError] = useState('')
  const [changeError, setChangeError] = useState('')
  const [disableError, setDisableError] = useState('')

  const updateSecuritySettings = (updates) => {
    dispatch({
      type: ACTIONS.UPDATE_SETTINGS,
      payload: {
        security: {
          ...securitySettings,
          ...updates,
        },
      },
    })
  }

  const handleEnableLock = async () => {
    if (!/^\d{4,8}$/.test(enableForm.pin)) {
      setEnableError('PIN must be 4–8 digits.')
      return
    }
    if (enableForm.pin !== enableForm.confirmPin) {
      setEnableError('PINs do not match.')
      return
    }
    try {
      const autoLockValue = Number(enableForm.autoLock || securitySettings.autoLockMinutes || 2)
      const salt = generateSalt()
      const hash = await hashPin(enableForm.pin, salt)
      updateSecuritySettings({
        appLockEnabled: true,
        appLockSalt: salt,
        appLockPinHash: hash,
        autoLockMinutes: autoLockValue,
      })
      showToast({ type: 'success', title: 'App lock enabled' })
      setEnableForm((current) => ({ ...current, pin: '', confirmPin: '' }))
      setEnableError('')
      securityContext?.triggerLock('manual')
    } catch (error) {
      console.error('Failed to enable app lock', error)
      setEnableError('Could not save PIN. Please try again.')
    }
  }

  const handleUpdateAutoLock = (value) => {
    updateSecuritySettings({ autoLockMinutes: Number(value) || 2 })
    showToast({ type: 'success', title: 'Auto-lock timer updated' })
  }

  const handleChangePin = async () => {
    if (!changeForm.current) {
      setChangeError('Enter your current PIN.')
      return
    }
    const matches = await verifyPinHash(
      changeForm.current,
      securitySettings.appLockSalt,
      securitySettings.appLockPinHash,
    )
    if (!matches) {
      setChangeError('Incorrect current PIN.')
      return
    }
    if (!/^\d{4,8}$/.test(changeForm.next)) {
      setChangeError('New PIN must be 4–8 digits.')
      return
    }
    if (changeForm.next !== changeForm.confirm) {
      setChangeError('New PIN entries do not match.')
      return
    }
    try {
      const salt = generateSalt()
      const hash = await hashPin(changeForm.next, salt)
      updateSecuritySettings({
        appLockSalt: salt,
        appLockPinHash: hash,
      })
      showToast({ type: 'success', title: 'PIN updated' })
      setChangeForm({ current: '', next: '', confirm: '' })
      setChangeError('')
    } catch (error) {
      console.error('Failed to change PIN', error)
      setChangeError('Could not update PIN. Please try again.')
    }
  }

  const handleDisableLock = async () => {
    if (!disablePin) {
      setDisableError('Enter your PIN to disable App Lock.')
      return
    }
    const matches = await verifyPinHash(
      disablePin,
      securitySettings.appLockSalt,
      securitySettings.appLockPinHash,
    )
    if (!matches) {
      setDisableError('Incorrect PIN.')
      return
    }
    updateSecuritySettings({
      appLockEnabled: false,
      appLockPinHash: null,
      appLockSalt: null,
    })
    setDisablePin('')
    setDisableError('')
    showToast({ type: 'success', title: 'App lock disabled' })
  }

  const handleExportPrefChange = (value) => {
    updateSecuritySettings({
      exportsEncryptedByDefault: value,
    })
    showToast({
      type: 'success',
      title: value ? 'Encrypted exports enabled' : 'Plain exports enabled',
    })
  }

  const autoLockOptions = [1, 2, 5, 10, 30]

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-semibold text-slate-900">Security</h3>
      <p className="text-sm text-slate-500">
        Protect sensitive data with App Lock, encrypted exports, and clear disclosures.
      </p>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-100 p-4">
          <h4 className="text-sm font-semibold text-slate-900">App Lock</h4>
          <p className="text-xs text-slate-500">
            {securitySettings.appLockEnabled
              ? `Enabled • Auto-lock after ${securitySettings.autoLockMinutes || 2} min`
              : 'Set a 4–8 digit PIN to block casual access to this workspace.'}
          </p>
          {securitySettings.appLockEnabled ? (
            <div className="mt-4 space-y-4">
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Auto-lock timer
                <select
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  value={securitySettings.autoLockMinutes || 2}
                  onChange={(event) => handleUpdateAutoLock(event.target.value)}
                >
                  {autoLockOptions.map((minutes) => (
                    <option key={minutes} value={minutes}>
                      {minutes} minute{minutes === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-brand-300 hover:text-brand-700"
                onClick={() => securityContext?.triggerLock('manual')}
              >
                Lock now
              </button>
              <div className="space-y-3 rounded-xl bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                  Change PIN
                </p>
                <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                  Current PIN
                  <input
                    type="password"
                    inputMode="numeric"
                    value={changeForm.current}
                    onChange={(event) =>
                      setChangeForm((current) => ({ ...current, current: event.target.value }))
                    }
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                  New PIN
                  <input
                    type="password"
                    inputMode="numeric"
                    value={changeForm.next}
                    onChange={(event) =>
                      setChangeForm((current) => ({ ...current, next: event.target.value }))
                    }
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                  Confirm new PIN
                  <input
                    type="password"
                    inputMode="numeric"
                    value={changeForm.confirm}
                    onChange={(event) =>
                      setChangeForm((current) => ({ ...current, confirm: event.target.value }))
                    }
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </label>
                {changeError ? <p className="text-xs text-rose-500">{changeError}</p> : null}
                <button
                  type="button"
                  className="w-full rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                  onClick={handleChangePin}
                >
                  Update PIN
                </button>
              </div>
              <div className="space-y-2 rounded-xl border border-rose-100 p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-rose-500">
                  Disable App Lock
                </p>
                <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                  PIN
                  <input
                    type="password"
                    inputMode="numeric"
                    value={disablePin}
                    onChange={(event) => {
                      setDisablePin(event.target.value)
                      setDisableError('')
                    }}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </label>
                {disableError ? <p className="text-xs text-rose-500">{disableError}</p> : null}
                <button
                  type="button"
                  className="w-full rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:border-rose-300"
                  onClick={handleDisableLock}
                >
                  Disable App Lock
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                PIN (4–8 digits)
                <input
                  type="password"
                  inputMode="numeric"
                  value={enableForm.pin}
                  onChange={(event) =>
                    setEnableForm((current) => ({ ...current, pin: event.target.value }))
                  }
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Confirm PIN
                <input
                  type="password"
                  inputMode="numeric"
                  value={enableForm.confirmPin}
                  onChange={(event) =>
                    setEnableForm((current) => ({ ...current, confirmPin: event.target.value }))
                  }
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
                Auto-lock after
                <select
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  value={enableForm.autoLock || securitySettings.autoLockMinutes || 2}
                  onChange={(event) =>
                    setEnableForm((current) => ({ ...current, autoLock: event.target.value }))
                  }
                >
                  {autoLockOptions.map((minutes) => (
                    <option key={minutes} value={minutes}>
                      {minutes} minute{minutes === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </label>
              {enableError ? <p className="text-xs text-rose-500">{enableError}</p> : null}
              <button
                type="button"
                className="w-full rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                onClick={handleEnableLock}
              >
                Enable App Lock
              </button>
            </div>
          )}
        </article>
        <article className="rounded-xl border border-slate-100 p-4">
          <h4 className="text-sm font-semibold text-slate-900">Encrypted exports</h4>
          <p className="text-xs text-slate-500">
            Local data remains on this device. For backups, encryption protects your business records when
            files leave the browser.
          </p>
          <label className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              className="rounded border-slate-300 text-brand-600 focus:ring-brand-200"
              checked={securitySettings.exportsEncryptedByDefault !== false}
              onChange={(event) => handleExportPrefChange(event.target.checked)}
            />
            Use encrypted exports by default
          </label>
          <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            All data stays local. App Lock prevents casual snooping, and encrypted exports secure the backup
            files you download. Full at-rest encryption for LocalStorage is on the roadmap and noted in
            Privacy disclosures below.
          </p>
        </article>
      </div>
    </section>
  )
}

const PrivacySection = () => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5">
    <h3 className="text-base font-semibold text-slate-900">Privacy</h3>
    <p className="text-sm text-slate-500">
      SmallBiz Ledger operates entirely on your device. Understanding how data is stored helps you decide
      when to export, encrypt, or clear information.
    </p>
    <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-700">
      <li>All data (transactions, parties, work items, attachments metadata) lives in this browser.</li>
      <li>No analytics or telemetry runs by default. Nothing is sent to external servers.</li>
      <li>
        Exports contain the full dataset. Use encrypted exports (recommended) and store them in a secure
        location.
      </li>
      <li>
        App Lock hides balances and names on shared devices. For stronger protection, also secure your device
        (OS PIN/biometrics).
      </li>
      <li>
        Full at-rest encryption for LocalStorage is planned; until then, filesystem access still reveals raw
        data. Keep devices patched and locked.
      </li>
    </ul>
    <p className="mt-4 text-xs text-slate-500">
      See docs/SECURITY.md for the complete security posture and controls.
    </p>
  </section>
)

const ClearDataModal = ({ step, value, error, onClose, onProceed, onChange, onConfirm }) => (
  <ModalContainer title="Clear all data" onClose={onClose}>
    {step === 'confirm' ? (
      <>
        <p className="text-sm text-slate-600">
          This action deletes every transaction, party, work item, and account from this browser. Export a backup first if
          you may need the data later.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:border-rose-300"
            onClick={onProceed}
          >
            Continue
          </button>
        </div>
      </>
    ) : (
      <>
        <p className="text-sm text-slate-600">
          This cannot be undone. Type <span className="font-semibold text-rose-600">DELETE</span> to confirm.
        </p>
        <input
          type="text"
          value={value}
          onChange={onChange}
          placeholder="DELETE"
          className="mt-4 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-100"
        />
        {error ? <p className="mt-2 text-sm text-rose-600">{error}</p> : null}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:border-rose-300 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={onConfirm}
            disabled={value !== 'DELETE'}
          >
            Delete data
          </button>
        </div>
      </>
    )}
  </ModalContainer>
)

const ModalContainer = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6">
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <button
          type="button"
          className="text-slate-400 transition hover:text-slate-600"
          onClick={onClose}
          aria-label="Close modal"
        >
          ✕
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  </div>
)

const buildBackupSummary = (state = {}) => ({
  transactions: Array.isArray(state.transactions) ? state.transactions.length : 0,
  parties: Array.isArray(state.parties) ? state.parties.length : 0,
  workItems: Array.isArray(state.workItems) ? state.workItems.length : 0,
  products: Array.isArray(state.products) ? state.products.length : 0,
  stockMoves: Array.isArray(state.stockMoves) ? state.stockMoves.length : 0,
  accounts: Array.isArray(state.accounts) ? state.accounts.length : 0,
  categories: Array.isArray(state.categories) ? state.categories.length : 0,
  transactionRange: computeDateRange(state.transactions, ['date', 'createdAt']),
  workItemRange: computeDateRange(state.workItems, ['dueDate', 'createdAt']),
})

const formatSummaryLabel = (label = '') =>
  label
    .replace(/([A-Z])/g, ' $1')
    .replace(/^\w/, (char) => char.toUpperCase())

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

const computeDateRange = (items = [], fields = []) => {
  if (!Array.isArray(items)) return null
  const timestamps = items
    .map((item) => {
      const fieldValue = fields.map((field) => item?.[field]).find(Boolean)
      if (!fieldValue) return null
      const parsed = new Date(fieldValue)
      return Number.isNaN(parsed.getTime()) ? null : parsed
    })
    .filter(Boolean)
    .map((date) => date.getTime())
    .sort((a, b) => a - b)
  if (!timestamps.length) return null
  const format = (value) => new Date(value).toISOString().split('T')[0]
  return {
    earliest: format(timestamps[0]),
    latest: format(timestamps[timestamps.length - 1]),
  }
}
