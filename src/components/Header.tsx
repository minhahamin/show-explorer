import { Link, NavLink } from 'react-router-dom'
import { useFavorites } from '../hooks/useFavorites'
import { useTheme } from '../hooks/useTheme'
import { MoonIcon, SunIcon } from './Icons'

const navCls = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-accent-soft text-accent-strong' : 'text-muted hover:text-fg'
  }`

export function Header() {
  const { dark, toggle } = useTheme()
  const { favorites } = useFavorites()

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-baseline gap-2" aria-label="Show Explorer 홈">
          <span className="font-display text-xl font-bold tracking-tight">Show Explorer</span>
          <span className="hidden text-xs text-muted sm:inline">TV 프로그램 탐색</span>
        </Link>
        <div className="flex items-center gap-1">
          <nav aria-label="주요 메뉴" className="flex items-center gap-1">
            <NavLink to="/" end className={navCls}>
              탐색
            </NavLink>
            <NavLink to="/favorites" className={navCls}>
              즐겨찾기
              {favorites.length > 0 && (
                <span className="ml-1.5 rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-on-accent">
                  {favorites.length}
                  <span className="sr-only">개</span>
                </span>
              )}
            </NavLink>
          </nav>
          <button
            type="button"
            onClick={toggle}
            aria-label={dark ? '라이트 모드로 전환' : '다크 모드로 전환'}
            className="ml-1 grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>
    </header>
  )
}
