import { Link, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { EmptyState } from './components/States'
import { BrowsePage } from './pages/BrowsePage'
import { DetailPage } from './pages/DetailPage'
import { FavoritesPage } from './pages/FavoritesPage'

export default function App() {
  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          // HashRouter 에서는 #main 앵커가 라우트를 깨뜨리므로 직접 포커스를 옮긴다.
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only rounded-full bg-accent px-4 py-2 font-medium text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
      >
        본문으로 건너뛰기
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Routes>
          <Route path="/" element={<BrowsePage />} />
          <Route path="/show/:id" element={<DetailPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route
            path="*"
            element={
              <EmptyState
                title="페이지를 찾을 수 없어요"
                action={
                  <Link to="/" className="text-sm font-medium text-accent-strong underline underline-offset-4">
                    홈으로 돌아가기
                  </Link>
                }
              />
            }
          />
        </Routes>
      </main>
      <footer className="border-t border-line py-8 text-center text-xs text-muted">
        데이터 제공:{' '}
        <a href="https://www.tvmaze.com/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-fg">
          TVmaze
        </a>{' '}
        (CC BY-SA)
      </footer>
    </>
  )
}
