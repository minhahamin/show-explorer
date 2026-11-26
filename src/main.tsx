import { QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { createQueryClient } from './queryClient'

const queryClient = createQueryClient()

// GitHub Pages 는 /show/1 같은 경로를 서버에서 찾지 못해 404 를 반환하므로 HashRouter(#/show/1)를 사용한다.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <App />
      </HashRouter>
    </QueryClientProvider>
  </StrictMode>,
)
