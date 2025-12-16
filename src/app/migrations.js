import { DATA_VERSION } from './constants'

export function runMigrations(state) {
  if (!state) {
    return state
  }

  const version = state?.metadata?.dataVersion ?? 0
  let nextState = { ...state }

  // Future migrations can be chained here.
  if (version < DATA_VERSION) {
    nextState = {
      ...nextState,
      metadata: {
        ...nextState.metadata,
        dataVersion: DATA_VERSION,
      },
    }
  }

  return nextState
}
