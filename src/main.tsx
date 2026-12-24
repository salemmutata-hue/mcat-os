import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { reloadWhenFilesAreGone } from './lib/reloadOnce'
import { registerServiceWorker } from './lib/push'

reloadWhenFilesAreGone()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// For phone notifications (the worker only shows them; it doesn't cache the app).
if (import.meta.env.PROD) window.addEventListener('load', () => void registerServiceWorker())
