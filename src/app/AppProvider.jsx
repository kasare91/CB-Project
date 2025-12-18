import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react'
import { appReducer } from './reducer'
import { loadPersistedState } from './persistence'
import { useLocalStorageSync } from '../hooks/useLocalStorage'
import { verifyPinHash, isCryptoSupported } from '@/utils/security'
import { ACTIONS } from './constants'
import AppLockScreen from '@/components/security/AppLockScreen'

const AppContext = createContext(null)

export const AppProvider = ({ children }) => {
  const [hydrated, setHydrated] = useState(false)
  const [state, dispatch] = useReducer(appReducer, undefined, () => loadPersistedState())
  const [lockState, setLockState] = useState({ locked: false, reason: null })
  const [lastInteraction, setLastInteraction] = useState(() => Date.now())
  const lockEnabledRef = useRef(false)

  useLocalStorageSync(state)

  useEffect(() => {
    setHydrated(true)
  }, [])

  const securitySettings = state.settings?.security || {}
  const lockEnabled =
    Boolean(securitySettings.appLockEnabled) &&
    Boolean(securitySettings.appLockPinHash) &&
    Boolean(securitySettings.appLockSalt)

  const triggerLock = useCallback(
    (reason = 'manual') => {
      if (!lockEnabled) return
      setLockState((current) => {
        if (current.locked) return current
        return { locked: true, reason }
      })
    },
    [lockEnabled],
  )

  const unlockWithPin = useCallback(
    async (pin) => {
      if (!lockEnabled) {
        setLockState({ locked: false, reason: null })
        return true
      }
      try {
        const isValid = await verifyPinHash(
          pin,
          securitySettings.appLockSalt,
          securitySettings.appLockPinHash,
        )
        if (isValid) {
          setLockState({ locked: false, reason: null })
          setLastInteraction(Date.now())
          return true
        }
      } catch (error) {
        console.error('Failed to verify PIN', error)
      }
      return false
    },
    [lockEnabled, securitySettings.appLockSalt, securitySettings.appLockPinHash],
  )

  useEffect(() => {
    if (!hydrated) return
    if (lockEnabled && !lockEnabledRef.current) {
      setLockState({ locked: true, reason: 'startup' })
    }
    if (!lockEnabled) {
      setLockState({ locked: false, reason: null })
    }
    lockEnabledRef.current = lockEnabled
  }, [hydrated, lockEnabled])

  useEffect(() => {
    if (!lockEnabled) return undefined
    const handleInteraction = () => {
      setLastInteraction(Date.now())
    }
    const events = ['pointerdown', 'keydown', 'touchstart']
    events.forEach((event) => window.addEventListener(event, handleInteraction))
    return () => {
      events.forEach((event) => window.removeEventListener(event, handleInteraction))
    }
  }, [lockEnabled])

  useEffect(() => {
    if (!lockEnabled || lockState.locked) return undefined
    const minutes = Number(securitySettings.autoLockMinutes || 2)
    const timeoutMs = Math.max(minutes, 0.5) * 60 * 1000
    const timeoutId = window.setTimeout(() => triggerLock('inactivity'), timeoutMs)
    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [lockEnabled, securitySettings.autoLockMinutes, lockState.locked, lastInteraction, triggerLock])

  useEffect(() => {
    if (!lockEnabled) return undefined
    const handleVisibility = () => {
      if (document.hidden) {
        triggerLock('background')
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [lockEnabled, triggerLock])

  const contextValue = useMemo(
    () => ({
      state,
      dispatch,
      security: {
        lockEnabled,
        lockState,
        triggerLock,
        unlockWithPin,
        cryptoAvailable: isCryptoSupported,
      },
    }),
    [state, lockEnabled, lockState, triggerLock, unlockWithPin],
  )

  return (
    <AppContext.Provider value={contextValue}>
      {hydrated ? (
        lockState.locked ? (
          <AppLockScreen
            businessName={state.settings?.businessName}
            lockReason={lockState.reason}
            onUnlock={unlockWithPin}
            onResetWorkspace={() => {
              if (window.confirm('Reset workspace and erase all data? This cannot be undone.')) {
                dispatch({ type: ACTIONS.RESET_STATE })
              }
            }}
          />
        ) : (
          children
        )
      ) : (
        <div className="flex min-h-screen items-center justify-center bg-slate-900 text-white">
          <p className="text-sm uppercase tracking-widest">Loading SmallBiz Ledger...</p>
        </div>
      )}
    </AppContext.Provider>
  )
}

export const useAppContext = () => {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider')
  }
  return context
}
