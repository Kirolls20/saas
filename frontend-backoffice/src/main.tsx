import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { configureAuth } from './auth'
import App from './App.tsx'
import './index.css'

// Dev: empty base URL → /api/* proxied to localhost:8000 by Vite.
// Prod: set VITE_API_BASE_URL to your API origin.
configureAuth({
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
