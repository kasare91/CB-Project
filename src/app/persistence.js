import { DATA_VERSION, STORAGE_KEY } from './constants'
import { runMigrations } from './migrations'
import { createInitialState } from './initialState'

const isBrowser = typeof window !== 'undefined'

export function loadPersistedState() {
  if (!isBrowser) {
    return createInitialState()
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return createInitialState()
    }

    const parsed = JSON.parse(raw)
    if (!parsed?.metadata) {
      return createInitialState()
    }

    return runMigrations(parsed)
  } catch (error) {
    console.error('Failed to parse stored data. Falling back to defaults.', error) // eslint-disable-line no-console
    return createInitialState()
  }
}

export function savePersistedState(state) {
  if (!isBrowser) {
    return
  }

  try {
    const prepared = {
      ...state,
      metadata: {
        ...state.metadata,
        dataVersion: DATA_VERSION,
        lastSavedAt: new Date().toISOString(),
      },
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prepared))
  } catch (error) {
    console.error('Failed to persist data to localStorage', error) // eslint-disable-line no-console
  }
}
