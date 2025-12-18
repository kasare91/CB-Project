import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    if (import.meta.env?.DEV) {
      console.error('Application crashed', error, info)
    }
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center text-slate-700">
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-8 shadow">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Oops</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-900">Something went wrong</h1>
            <p className="mt-2 text-sm text-slate-600">
              The workspace encountered an unexpected error. Please reload the page to continue.
            </p>
            <button
              type="button"
              className="mt-4 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              onClick={this.handleReload}
            >
              Reload app
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
