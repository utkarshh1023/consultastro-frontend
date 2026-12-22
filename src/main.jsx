import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import '@fontsource/tiro-devanagari-hindi/400.css'
import '@fontsource/mukta/400.css'
import '@fontsource/mukta/600.css'
import './index.css'
import App from './App'
import { AppProvider } from './lib/app'

const client = new QueryClient({ defaultOptions: { queries: { retry: (n, e) => n < 2 && !(e.response?.status < 500), refetchOnWindowFocus: false, staleTime: 15_000 } } })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <AppProvider><App /></AppProvider>
        <Toaster position="top-center" toastOptions={{ duration: 5000, style: { background: '#1d1547', color: '#f1eef9', border: '1px solid #494b80' } }} />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
