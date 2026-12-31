import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.jsx'

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', background: '#0B0B0E', color: '#F4F4F5', fontFamily: 'monospace', textAlign: 'center', gap: '12px' }}>
          <div style={{ fontSize: '16px', fontWeight: 700 }}>CodeLens hit a temporary render error</div>
          <div style={{ fontSize: '12px', color: '#a1a1aa', maxWidth: '520px' }}>{String(this.state.error?.message || this.state.error)}</div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ marginTop: '8px', padding: '8px 16px', borderRadius: '8px', border: '1px solid #F4F4F5', background: 'transparent', color: '#F4F4F5', cursor: 'pointer' }}
          >
            Reload Page
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
)
