import { runMigrations } from '@/app/migrations'
import { generateId } from '@/utils/ids'
import { nowISO } from '@/utils/date'

const REQUIRED_KEYS = [
  'transactions',
  'parties',
  'workItems',
  'products',
  'stockMoves',
  'accounts',
  'categories',
  'settings',
  'metadata',
]

const ensureArray = (value) => (Array.isArray(value) ? value : [])

const sanitizeStateShape = (state = {}) => ({
  ...state,
  transactions: ensureArray(state.transactions),
  parties: ensureArray(state.parties),
  workItems: ensureArray(state.workItems),
  products: ensureArray(state.products),
  stockMoves: ensureArray(state.stockMoves),
  accounts: ensureArray(state.accounts),
  categories: ensureArray(state.categories),
  settings: state.settings && typeof state.settings === 'object' ? { ...state.settings } : {},
  metadata: state.metadata && typeof state.metadata === 'object' ? { ...state.metadata } : {},
})

const ensureUniqueIds = (items = [], label, errors = []) => {
  const seen = new Set()
  items.forEach((item, index) => {
    if (!item?.id) {
      errors.push(`${label} entry at index ${index} is missing an id.`)
      return
    }
    if (seen.has(item.id)) {
      errors.push(`${label} contains duplicate id: ${item.id}`)
    } else {
      seen.add(item.id)
    }
  })
}

const ensureReference = (collection = [], id) => collection.some((item) => item.id === id)

const validateReferences = (state, errors) => {
  const { parties, workItems, products, accounts, categories, stockMoves, transactions } = state
  transactions.forEach((txn) => {
    if (txn.partyId && !ensureReference(parties, txn.partyId, 'party')) {
      errors.push(`Transaction ${txn.id} references missing party ${txn.partyId}.`)
    }
    if (txn.accountId && !ensureReference(accounts, txn.accountId, 'account')) {
      errors.push(`Transaction ${txn.id} references missing account ${txn.accountId}.`)
    }
    if (txn.categoryId && !ensureReference(categories, txn.categoryId, 'category')) {
      errors.push(`Transaction ${txn.id} references missing category ${txn.categoryId}.`)
    }
    if (txn.workItemId && !ensureReference(workItems, txn.workItemId, 'workItem')) {
      errors.push(`Transaction ${txn.id} references missing work item ${txn.workItemId}.`)
    }
  })

  workItems.forEach((workItem) => {
    if (workItem.partyId && !ensureReference(parties, workItem.partyId, 'party')) {
      errors.push(`Work item ${workItem.id} references missing party ${workItem.partyId}.`)
    }
  })

  stockMoves.forEach((move) => {
    if (!move.productId || !ensureReference(products, move.productId, 'product')) {
      errors.push(`Stock move ${move.id} is missing a valid product reference.`)
    }
    if (move.workItemId && !ensureReference(workItems, move.workItemId, 'workItem')) {
      errors.push(`Stock move ${move.id} references missing work item ${move.workItemId}.`)
    }
  })
}

export const validateBackupJSON = (rawData, options = {}) => {
  const errors = []
  if (!rawData || typeof rawData !== 'object') {
    return { valid: false, errors: ['Backup file must contain a JSON object.'] }
  }

  const payload =
    rawData.data && typeof rawData.data === 'object' ? rawData.data : rawData

  REQUIRED_KEYS.forEach((key) => {
    if (key === 'settings' || key === 'metadata') {
      if (!payload[key] || typeof payload[key] !== 'object') {
        errors.push(`Missing "${key}" object in backup.`)
      }
      return
    }
    if (!Array.isArray(payload[key])) {
      errors.push(`Missing "${key}" array in backup.`)
    }
  })

  if (payload.metadata && typeof payload.metadata.dataVersion === 'undefined') {
    errors.push('Backup metadata is missing dataVersion.')
  }

  if (options.fileSizeBytes && options.maxFileSizeBytes) {
    if (options.fileSizeBytes > options.maxFileSizeBytes) {
      errors.push('Backup file exceeds the maximum supported size.')
    }
  }

  const sanitizedPayload = sanitizeStateShape(payload)

  ensureUniqueIds(sanitizedPayload.transactions, 'Transactions', errors)
  ensureUniqueIds(sanitizedPayload.parties, 'Parties', errors)
  ensureUniqueIds(sanitizedPayload.workItems, 'Work items', errors)
  ensureUniqueIds(sanitizedPayload.products, 'Products', errors)
  ensureUniqueIds(sanitizedPayload.stockMoves, 'Stock moves', errors)
  ensureUniqueIds(sanitizedPayload.accounts, 'Accounts', errors)
  ensureUniqueIds(sanitizedPayload.categories, 'Categories', errors)

  validateReferences(sanitizedPayload, errors)

  return {
    valid: errors.length === 0,
    errors,
    state: errors.length === 0 ? payload : null,
    backupMetadata: rawData.metadata || null,
  }
}

export const mergeBackup = (currentState = {}, incomingState = {}) => {
  const sanitizedIncoming = sanitizeStateShape(runMigrations(incomingState))
  const sanitizedCurrent = sanitizeStateShape(currentState)
  const mergeCollection = (current = [], incoming = []) => {
    const existingIds = new Set(current.map((item) => item.id).filter(Boolean))
    const additions = incoming
      .filter((item) => item && typeof item === 'object')
      .filter((item) => {
        if (!item.id) return true
        return !existingIds.has(item.id)
      })
      .map((item) => {
        const id = item.id || generateId()
        const createdAt = item.createdAt || nowISO()
        return {
          ...item,
          id,
          createdAt,
          updatedAt: item.updatedAt || createdAt,
        }
      })
    return [...additions, ...current]
  }

  const merged = {
    ...sanitizedCurrent,
    transactions: mergeCollection(sanitizedCurrent.transactions, sanitizedIncoming.transactions),
    parties: mergeCollection(sanitizedCurrent.parties, sanitizedIncoming.parties),
    workItems: mergeCollection(sanitizedCurrent.workItems, sanitizedIncoming.workItems),
    products: mergeCollection(sanitizedCurrent.products, sanitizedIncoming.products),
    stockMoves: mergeCollection(sanitizedCurrent.stockMoves, sanitizedIncoming.stockMoves),
    accounts: mergeCollection(sanitizedCurrent.accounts, sanitizedIncoming.accounts),
    categories: mergeCollection(sanitizedCurrent.categories, sanitizedIncoming.categories),
  }

  merged.settings = {
    ...sanitizedCurrent.settings,
    workItemCounter: Math.max(
      sanitizedCurrent.settings?.workItemCounter || 1,
      sanitizedIncoming.settings?.workItemCounter || 1,
    ),
    updatedAt: nowISO(),
  }

  merged.metadata = {
    ...sanitizedCurrent.metadata,
    dataVersion:
      sanitizedCurrent.metadata?.dataVersion ??
      sanitizedIncoming.metadata?.dataVersion ??
      null,
    lastMergedAt: nowISO(),
  }

  return merged
}

export const replaceBackup = (incomingState = {}) =>
  sanitizeStateShape(runMigrations(incomingState))
