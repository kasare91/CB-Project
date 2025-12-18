import { ACTIONS } from './constants'
import { createInitialState } from './initialState'
import { nowISO } from '@/utils/date'
import { generateId } from '@/utils/ids'

const toArray = (value) => {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

const addEntities = (collection, payload) => {
  const items = toArray(payload).map((entity) => {
    const timestamp = nowISO()
    return {
      ...entity,
      id: entity.id ?? generateId(),
      createdAt: entity.createdAt ?? timestamp,
      updatedAt: timestamp,
      isDeleted: entity.isDeleted ?? false,
      deletedAt: entity.deletedAt ?? null,
    }
  })
  return [...items, ...collection]
}

const updateEntities = (collection, payload) => {
  const updates = toArray(payload)
  if (!updates.length) return collection

  return collection.map((item) => {
    const update = updates.find((entry) => entry.id === item.id)
    if (!update) return item
    return {
      ...item,
      ...update,
      id: item.id,
      createdAt: item.createdAt,
      updatedAt: nowISO(),
    }
  })
}

const deleteEntities = (collection, payload) => {
  const ids = new Set(
    toArray(payload)
      .map((entry) => (typeof entry === 'string' ? entry : entry?.id))
      .filter(Boolean),
  )
  if (!ids.size) return collection
  return collection.filter((item) => !ids.has(item.id))
}

const softDeleteEntities = (collection, payload) => {
  const ids = new Set(
    toArray(payload)
      .map((entry) => (typeof entry === 'string' ? entry : entry?.id))
      .filter(Boolean),
  )
  if (!ids.size) return collection
  const timestamp = nowISO()
  return collection.map((item) => {
    if (!ids.has(item.id)) return item
    if (item.isDeleted) return item
    return {
      ...item,
      isDeleted: true,
      deletedAt: timestamp,
      updatedAt: timestamp,
    }
  })
}

const applySettingsUpdate = (settings, updates) => {
  if (!updates) return settings
  return {
    ...settings,
    ...updates,
    updatedAt: nowISO(),
  }
}

const applyWorkItemStatus = (workItems, { id, status }) => {
  if (!id || !status) return workItems
  return workItems.map((item) =>
    item.id === id
      ? {
          ...item,
          status,
          updatedAt: nowISO(),
        }
      : item,
  )
}

const updateProductStock = (products, move, direction = 'add') => {
  if (!move?.productId) return products
  return products.map((product) => {
    if (product.id !== move.productId) return product
    const baseDelta = getStockDelta(move)
    const adjustment = direction === 'remove' ? -baseDelta : baseDelta

    return {
      ...product,
      currentStock: Number(product.currentStock || 0) + adjustment,
      updatedAt: nowISO(),
    }
  })
}

const getStockDelta = (move = {}) => {
  const qty = Number(move.quantity || 0)
  if (move.type === 'out') {
    return -Math.abs(qty)
  }
  if (move.type === 'adjustment') {
    return qty
  }
  return Math.abs(qty)
}

const wouldCreateNegativeStock = (products = [], move = {}) => {
  if (!move.productId) return false
  const product = products.find((item) => item.id === move.productId)
  if (!product) return false
  const next = Number(product.currentStock || 0) + getStockDelta(move)
  return next < 0
}

const applyStockMovesSafely = (products = [], moves = []) => {
  let snapshot = products
  const applied = []
  moves.forEach((move) => {
    if (wouldCreateNegativeStock(snapshot, move)) {
      if (import.meta.env?.DEV) {
        console.warn(`Skipping stock move ${move.id || ''} to prevent negative stock.`)
      }
      return
    }
    applied.push(move)
    snapshot = updateProductStock(snapshot, move, 'add')
  })
  return {
    appliedMoves: applied,
    nextProducts: snapshot,
  }
}

const extractIds = (payload) =>
  toArray(payload)
    .map((entry) => (typeof entry === 'string' ? entry : entry?.id))
    .filter(Boolean)

const canDeleteParty = (state, partyId) => {
  if (!partyId) return false
  const transactionsUsingParty = state.transactions.some((txn) => txn.partyId === partyId)
  const workItemsUsingParty = state.workItems.some(
    (item) => item.partyId === partyId && !item.isDeleted,
  )
  return !(transactionsUsingParty || workItemsUsingParty)
}

const canDeleteWorkItem = (state, workItemId) => {
  if (!workItemId) return false
  const transactionsUsingWorkItem = state.transactions.some(
    (txn) => txn.workItemId === workItemId,
  )
  const stockMovesUsingWorkItem = state.stockMoves.some(
    (move) => move.workItemId === workItemId && !move.isDeleted,
  )
  return !(transactionsUsingWorkItem || stockMovesUsingWorkItem)
}

const canDeleteProduct = (state, productId) => {
  if (!productId) return false
  const product = state.products.find((item) => item.id === productId)
  if (!product) return false
  if (Number(product.currentStock || 0) > 0) {
    return false
  }
  const hasMoves = state.stockMoves.some(
    (move) => move.productId === productId && !move.isDeleted,
  )
  return !hasMoves
}

const isAccountReferenced = (state, accountId) =>
  state.transactions.some(
    (txn) =>
      txn.accountId === accountId ||
      txn.fromAccountId === accountId ||
      txn.toAccountId === accountId,
  )

const isCategoryReferenced = (state, categoryId) =>
  state.transactions.some((txn) => txn.categoryId === categoryId) ||
  state.products.some((product) => product.categoryId === categoryId)

const hydrateState = (payload) => {
  if (!payload) return createInitialState()
  return {
    ...payload,
    metadata: {
      ...payload.metadata,
      lastHydratedAt: nowISO(),
    },
  }
}

export function appReducer(state, action) {
  switch (action.type) {
    case ACTIONS.ADD_TRANSACTION:
      return {
        ...state,
        transactions: addEntities(state.transactions, action.payload),
      }
    case ACTIONS.UPDATE_TRANSACTION:
      return {
        ...state,
        transactions: updateEntities(state.transactions, action.payload),
      }
    case ACTIONS.DELETE_TRANSACTION:
      return {
        ...state,
        transactions: deleteEntities(state.transactions, action.payload),
      }
    case ACTIONS.ADD_PARTY:
      return {
        ...state,
        parties: addEntities(state.parties, action.payload),
      }
    case ACTIONS.UPDATE_PARTY:
      return {
        ...state,
        parties: updateEntities(state.parties, action.payload),
      }
    case ACTIONS.DELETE_PARTY: {
      const targetIds = extractIds(action.payload)
      const deletableIds = targetIds.filter((id) => canDeleteParty(state, id))
      if (!deletableIds.length) {
        if (import.meta.env?.DEV && targetIds.length) {
          console.warn('Blocked party deletion because it is still referenced.')
        }
        return state
      }
      return {
        ...state,
        parties: softDeleteEntities(state.parties, deletableIds),
      }
    }
    case ACTIONS.ADD_WORK_ITEM:
      return {
        ...state,
        workItems: addEntities(state.workItems, action.payload),
      }
    case ACTIONS.UPDATE_WORK_ITEM:
      return {
        ...state,
        workItems: updateEntities(state.workItems, action.payload),
      }
    case ACTIONS.UPDATE_WORK_ITEM_STATUS:
      return {
        ...state,
        workItems: applyWorkItemStatus(state.workItems, action.payload || {}),
      }
    case ACTIONS.DELETE_WORK_ITEM: {
      const targetIds = extractIds(action.payload)
      const deletableIds = targetIds.filter((id) => canDeleteWorkItem(state, id))
      if (!deletableIds.length) {
        if (import.meta.env?.DEV && targetIds.length) {
          console.warn('Blocked work item deletion because it is still referenced.')
        }
        return state
      }
      return {
        ...state,
        workItems: softDeleteEntities(state.workItems, deletableIds),
      }
    }
    case ACTIONS.ADD_PRODUCT:
      return {
        ...state,
        products: addEntities(state.products, action.payload),
      }
    case ACTIONS.UPDATE_PRODUCT:
      return {
        ...state,
        products: updateEntities(state.products, action.payload),
      }
    case ACTIONS.DELETE_PRODUCT: {
      const targetIds = extractIds(action.payload)
      const deletableIds = targetIds.filter((id) => canDeleteProduct(state, id))
      if (!deletableIds.length) {
        if (import.meta.env?.DEV && targetIds.length) {
          console.warn('Blocked product deletion because it still has stock or linked moves.')
        }
        return state
      }
      return {
        ...state,
        products: softDeleteEntities(state.products, deletableIds),
      }
    }
    case ACTIONS.ADD_STOCK_MOVE: {
      const movePayload = toArray(action.payload).map((move) => ({
        ...move,
        id: move.id ?? generateId(),
        createdAt: move.createdAt ?? nowISO(),
        updatedAt: nowISO(),
        isDeleted: move.isDeleted ?? false,
        deletedAt: move.deletedAt ?? null,
      }))
      const { appliedMoves, nextProducts } = applyStockMovesSafely(state.products, movePayload)
      if (!appliedMoves.length) {
        return state
      }
      return {
        ...state,
        stockMoves: [...appliedMoves, ...state.stockMoves],
        products: nextProducts,
      }
    }
    case ACTIONS.DELETE_STOCK_MOVE: {
      const ids = new Set(
        toArray(action.payload)
          .map((entry) => (typeof entry === 'string' ? entry : entry?.id))
          .filter(Boolean),
      )
      const movesToDelete = state.stockMoves.filter((move) =>
        ids.has(move.id),
      )
      return {
        ...state,
        stockMoves: deleteEntities(state.stockMoves, action.payload),
        products: movesToDelete.reduce(
          (products, move) => updateProductStock(products, move, 'remove'),
          state.products,
        ),
      }
    }
    case ACTIONS.UPSERT_ACCOUNT: {
      const payload = action.payload ?? {}
      const existing = state.accounts.find((item) => item.id === payload.id)
      if (existing) {
        return {
          ...state,
          accounts: updateEntities(state.accounts, payload),
        }
      }
      return {
        ...state,
        accounts: addEntities(state.accounts, payload),
      }
    }
    case ACTIONS.DELETE_ACCOUNT: {
      const deletableIds = extractIds(action.payload).filter(
        (id) => !isAccountReferenced(state, id),
      )
      if (!deletableIds.length) {
        if (import.meta.env?.DEV && extractIds(action.payload).length) {
          console.warn('Blocked account deletion because it is still referenced.')
        }
        return state
      }
      return {
        ...state,
        accounts: deleteEntities(state.accounts, deletableIds),
      }
    }
    case ACTIONS.UPSERT_CATEGORY: {
      const payload = action.payload ?? {}
      const existing = state.categories.find((item) => item.id === payload.id)
      if (existing) {
        return {
          ...state,
          categories: updateEntities(state.categories, payload),
        }
      }
      return {
        ...state,
        categories: addEntities(state.categories, payload),
      }
    }
    case ACTIONS.DELETE_CATEGORY: {
      const deletableIds = extractIds(action.payload).filter(
        (id) => !isCategoryReferenced(state, id),
      )
      if (!deletableIds.length) {
        if (import.meta.env?.DEV && extractIds(action.payload).length) {
          console.warn('Blocked category deletion because it is still referenced.')
        }
        return state
      }
      return {
        ...state,
        categories: deleteEntities(state.categories, deletableIds),
      }
    }
    case ACTIONS.UPDATE_SETTINGS:
      return {
        ...state,
        settings: applySettingsUpdate(state.settings, action.payload),
      }
    case ACTIONS.LOAD_DEMO_DATA:
      return hydrateState(action.payload)
    case ACTIONS.IMPORT_STATE:
      return hydrateState(action.payload)
    case ACTIONS.RESET_STATE:
      return createInitialState()
    default:
      if (import.meta.env?.DEV) {
        console.warn(`Unhandled action type: ${action.type}`)
      }
      return state
  }
}
