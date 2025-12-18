import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { generateId } from '@/utils/ids'

const ToastContext = createContext(null)

const TOAST_TIMEOUT = 4000

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    ({ title, description = '', type = 'info', duration = TOAST_TIMEOUT }) => {
      if (!title) return
      const id = generateId()
      setToasts((current) => [...current, { id, title, description, type }])
      window.setTimeout(() => dismissToast(id), duration)
    },
    [dismissToast],
  )

  const value = useMemo(
    () => ({
      showToast,
      dismissToast,
    }),
    [showToast, dismissToast],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-6 right-6 z-[9999] flex max-w-sm flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-2xl border px-4 py-3 shadow-lg transition ${
              toast.type === 'success'
                ? 'border-emerald-100 bg-emerald-50 text-emerald-800'
                : toast.type === 'error'
                  ? 'border-rose-100 bg-rose-50 text-rose-800'
                  : 'border-slate-200 bg-white text-slate-800'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.description ? (
                  <p className="text-xs text-slate-600">{toast.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                className="text-xs text-slate-400 transition hover:text-slate-600"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
