import { DATA_VERSION } from './constants'

const ensureSecuritySettings = (settings = {}) => {
  const defaults = {
    appLockEnabled: false,
    appLockPinHash: null,
    appLockSalt: null,
    autoLockMinutes: 2,
    encryptionEnabled: false,
    exportsEncryptedByDefault: true,
    privacyAcknowledgedAt: null,
  }
  return {
    ...settings,
    security: {
      ...defaults,
      ...(settings.security || {}),
    },
  }
}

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
      settings: ensureSecuritySettings(nextState.settings),
      metadata: {
        ...nextState.metadata,
        dataVersion: DATA_VERSION,
      },
    }
  } else if (!nextState?.settings?.security) {
    nextState = {
      ...nextState,
      settings: ensureSecuritySettings(nextState.settings),
    }
  }

  return nextState
}
