import { useEffect } from 'react'
import { savePersistedState } from '@/app/persistence'

export const useLocalStorageSync = (state, delay = 500) => {
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      savePersistedState(state)
    }, delay)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [state, delay])
}
