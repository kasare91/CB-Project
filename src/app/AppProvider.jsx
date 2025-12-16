import { createContext, useContext, useMemo, useReducer, useState, useEffect } from 'react'
import { appReducer } from './reducer'
import { initialState } from './initialState'
import { loadPersistedState } from './persistence'
import { useLocalStorageSync } from '../hooks/useLocalStorage'

const AppContext = createContext(null)

export const AppProvider = ({ children }) => {
  const [hydrated, setHydrated] = useState(false)
  const [state, dispatch] = useReducer(
    appReducer,
    initialState,
    () => loadPersistedState() ?? initialState,
  )

  useLocalStorageSync(state)

  useEffect(() => {
    setHydrated(true)
  }, [])

  const contextValue = useMemo(
    () => ({
      state,
      dispatch,
    }),
    [state],
  )

  return (
    <AppContext.Provider value={contextValue}>
      {hydrated ? (
        children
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
