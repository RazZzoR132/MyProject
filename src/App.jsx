import { HashRouter, Routes, Route, Outlet } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AudioPlayerProvider, useAudioPlayer } from './context/AudioPlayerContext'
import { CustomizerProvider } from './context/CustomizerContext'
import Navbar from './components/Navbar'
import MiniPlayer from './components/MiniPlayer'
import PageBackground from './components/PageBackground'
import Customizer from './components/Customizer'
import ClickEffects from './components/ClickEffects'
import ArchivePage from './pages/ArchivePage'
import PhotoPage from './pages/PhotoPage'
import VideoPage from './pages/VideoPage'
import MusicPage from './pages/MusicPage'
import AdminPage from './pages/AdminPage'

// Текущий год вычисляем один раз на уровне модуля (не при каждом рендере)
const CURRENT_YEAR = new Date().getFullYear()

/**
 * Layout — обёртка для публичных страниц: шапка + контент + подвал.
 * Если активен мини-плеер, добавляет нижний отступ, чтобы контент не скрывался.
 */
function Layout() {
  const { hasTrack } = useAudioPlayer()
  return (
    <div className="relative flex min-h-screen flex-col bg-transparent">
      <Navbar />
      <main className={`relative z-10 flex-1 ${hasTrack ? 'pb-24' : ''}`}>
        <Outlet />
      </main>
      <footer className="relative z-10 mt-auto border-t border-slate-200/70 bg-white/70 px-4 py-6 text-center text-xs text-slate-400 backdrop-blur-md dark:border-slate-800/70 dark:bg-slate-950/60 dark:text-slate-500">
        © {CURRENT_YEAR} Медиапортал · Файловый архив
      </footer>
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AudioPlayerProvider>
        <CustomizerProvider>
          <HashRouter>
            {/* Глобальный граффити-фон — за контентом всех страниц */}
            <PageBackground />
            {/* Эффекты нажатия (ripple) */}
            <ClickEffects />
            <Routes>
              {/* Публичные маршруты с layout */}
              <Route element={<Layout />}>
                {/* Корень = каталог «Все файлы / Архивы» */}
                <Route index element={<ArchivePage />} />
                <Route path="photos" element={<PhotoPage />} />
                <Route path="videos" element={<VideoPage />} />
                <Route path="music" element={<MusicPage />} />
              </Route>
              {/* Админка — свой layout (настраивается в Шаге 5) */}
              <Route path="admin" element={<AdminPage />} />
            </Routes>
            {/* Глобальный мини-плеер — поверх всего, живёт над роутером */}
            <MiniPlayer />
            {/* Кнопка-кастомайзер оформления */}
            <Customizer />
          </HashRouter>
        </CustomizerProvider>
      </AudioPlayerProvider>
    </ThemeProvider>
  )
}

export default App

