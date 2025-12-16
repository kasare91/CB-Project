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
    const qty = Number(move.quantity || 0)
    let delta = qty

    if (move.type === 'out') {
      delta = -Math.abs(qty)
    } else if (move.type === 'adjustment') {
      delta = qty
    }

    const adjustment = direction === 'remove' ? -delta : delta

    return {
      ...product,
      currentStock: Number(product.currentStock || 0) + adjustment,
      updatedAt: nowISO(),
    }
  })
}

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
    case ACTIONS.DELETE_PARTY:
      return {
        ...state,
        parties: deleteEntities(state.parties, action.payload),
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
    case ACTIONS.DELETE_WORK_ITEM:
      return {
        ...state,
        workItems: deleteEntities(state.workItems, action.payload),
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
    case ACTIONS.DELETE_PRODUCT:
      return {
        ...state,
        products: deleteEntities(state.products, action.payload),
      }
    case ACTIONS.ADD_STOCK_MOVE: {
      const movePayload = toArray(action.payload).map((move) => ({
        ...move,
        id: move.id ?? generateId(),
        createdAt: move.createdAt ?? nowISO(),
        updatedAt: nowISO(),
      }))
      const productsAfterMoves = movePayload.reduce(
        (products, move) => updateProductStock(products, move, 'add'),
        state.products,
      )
      return {
        ...state,
        stockMoves: [...movePayload, ...state.stockMoves],
        products: productsAfterMoves,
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
    case ACTIONS.DELETE_ACCOUNT:
      return {
        ...state,
        accounts: deleteEntities(state.accounts, action.payload),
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
    case ACTIONS.DELETE_CATEGORY:
      return {
        ...state,
        categories: deleteEntities(state.categories, action.payload),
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
        // eslint-disable-next-line no-console
        console.warn(`Unhandled action type: ${action.type}`)
      }
      return state
  }
}
