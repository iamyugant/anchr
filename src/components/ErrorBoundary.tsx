import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('anchr render error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="boot-error">
          <strong>Something went wrong</strong>
          <p>{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 rounded-full bg-[#0F766E] px-5 py-2 text-sm text-white"
          >
            Reload
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
