import { useState, useEffect, useRef } from 'react'
import { NavLink, useLocation, useSearchParams } from 'react-router-dom'
import {
  Archive,
  Image,
  Video,
  Music,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  HardDrive,
  Shield,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

const NAV_ITEMS = [
  { to: '/', label: 'Все файлы', icon: Archive, end: true },
  { to: '/photos', label: 'Фотогалерея', icon: Image },
  { to: '/videos', label: 'Видео', icon: Video },
  { to: '/music', label: 'Музыка', icon: Music },
]

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const location = useLocation()
  const debounceRef = useRef(null)

  // Синхронизация с URL при смене раздела/запроса
  useEffect(() => {
    setQuery(searchParams.get('q') || '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  // Живой поиск с дебаунсом 350мс
  const updateQuery = (value) => {
    setQuery(value)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams)
      if (value.trim()) params.set('q', value.trim())
      else params.delete('q')
      params.delete('p') // сброс пагинации при поиске
      setSearchParams(params, { replace: true })
    }, 350)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    clearTimeout(debounceRef.current)
    const params = new URLSearchParams(searchParams)
    if (query.trim()) params.set('q', query.trim())
    else params.delete('q')
    params.delete('p')
    setSearchParams(params, { replace: true })
    setMobileOpen(false)
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* Логотип */}
        <NavLink to="/" className="flex shrink-0 items-center gap-2" onClick={() => setMobileOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
            <HardDrive size={18} />
          </span>
          <span className="hidden text-base font-bold text-slate-900 sm:block dark:text-white">
            Медиапортал
          </span>
        </NavLink>

        {/* Меню — десктоп */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Поиск */}
        <form onSubmit={handleSearch} className="ml-auto hidden max-w-xs flex-1 md:block">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              placeholder="Поиск по названию, описанию…"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          {/* Тема */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Переключить тему"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Админка */}
          <NavLink
            to="/admin"
            aria-label="Админ-панель"
            className="hidden h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 sm:flex dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Shield size={18} />
          </NavLink>

          {/* Мобильное меню */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Меню"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Мобильное выпадающее меню */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <form onSubmit={handleSearch} className="mb-3">
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => updateQuery(e.target.value)}
                placeholder="Поиск…"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </form>
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={linkClass} onClick={() => setMobileOpen(false)}>
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
            <NavLink to="/admin" className={linkClass} onClick={() => setMobileOpen(false)}>
              <Shield size={16} />
              Админ-панель
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  )
}
