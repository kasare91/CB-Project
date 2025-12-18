import { useState } from 'react'

const lockReasonMessages = {
  startup: 'Enter your PIN to unlock this workspace.',
  inactivity: 'The app locked itself after inactivity.',
  background: 'The app was hidden and locked automatically.',
  manual: 'The workspace has been locked.',
}

const AppLockScreen = ({ businessName, lockReason, onUnlock, onResetWorkspace }) => {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!pin.trim()) {
      setError('Enter your PIN to continue.')
      return
    }
    setBusy(true)
    const success = await onUnlock(pin.trim())
    if (!success) {
      setError('Incorrect PIN. Try again.')
    } else {
      setError('')
      setPin('')
    }
    setBusy(false)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 p-6 text-white">
      <div className="w-full max-w-sm rounded-2xl bg-slate-800 p-6 shadow-2xl">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Workspace Locked</p>
        <h1 className="mt-2 text-2xl font-semibold">{businessName || 'SmallBiz Ledger'}</h1>
        <p className="mt-2 text-sm text-slate-300">
          {lockReasonMessages[lockReason] || 'Enter your PIN to continue.'}
        </p>
        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-200">
            PIN
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              className="rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 tracking-[0.3em] text-center text-lg text-white focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
              value={pin}
              onChange={(event) => {
                setPin(event.target.value.replace(/[^0-9]/g, '').slice(0, 8))
                setError('')
              }}
              placeholder="••••"
            />
          </label>
          {error ? <p className="text-sm text-rose-400">{error}</p> : null}
          <button
            type="submit"
            className="w-full rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={busy}
          >
            {busy ? 'Unlocking…' : 'Unlock'}
          </button>
        </form>
        <p className="mt-4 text-xs text-slate-400">
          Forgotten PIN? You can clear the workspace and start over. This permanently deletes all local
          data.
        </p>
        <button
          type="button"
          className="mt-2 text-sm font-semibold text-rose-300 underline underline-offset-2 hover:text-rose-200"
          onClick={onResetWorkspace}
        >
          Reset workspace
        </button>
      </div>
    </div>
  )
}

export default AppLockScreen
