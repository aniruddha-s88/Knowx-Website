import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

class AppErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error('Website render error:', error, info) }
  render() {
    if (this.state.error) return <main style={{ minHeight: '100%', padding: 32, background: '#0A0F1E', color: '#e6e9f5', fontFamily: 'system-ui' }}><h1>Website could not load</h1><p>{this.state.error.message}</p></main>
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(<StrictMode><AppErrorBoundary><App /></AppErrorBoundary></StrictMode>)
