import { ACTIONS } from './constants'
import { initialState } from './initialState'

const reducers = {
  [ACTIONS.RESET_STATE]: () => ({
    ...initialState,
    metadata: {
      ...initialState.metadata,
      lastHydratedAt: new Date().toISOString(),
    },
  }),
  [ACTIONS.IMPORT_STATE]: (state, payload) => ({
    ...state,
    ...payload,
    metadata: {
      ...state.metadata,
      ...payload?.metadata,
      lastHydratedAt: new Date().toISOString(),
    },
  }),
}

export function appReducer(state, action) {
  const handler = reducers[action.type]
  if (handler) {
    return handler(state, action.payload)
  }

  if (import.meta.env?.DEV) {
    // eslint-disable-next-line no-console
    console.warn(`Unhandled action type: ${action.type}`)
  }

  return state
}
