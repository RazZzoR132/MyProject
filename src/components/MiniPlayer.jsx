import { Music, Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Download, X, Loader2 } from 'lucide-react'
import { useAudioPlayer } from '../context/AudioPlayerContext'
import { formatDuration } from '../lib/utils'
import { incrementDownloads } from '../hooks/useMediaItems'

/**
 * Закреплённый внизу мини-плеер. Показывается, когда выбран трек.
 * Музыка продолжает играть при переходе между страницами.
 */
export default function MiniPlayer() {
  const {
    currentTrack,
    isPlaying,
    loading,
    currentTime,
    duration,
    volume,
    muted,
    toggle,
    next,
    prev,
    seek,
    setVolume,
    toggleMute,
    close,
    hasTrack,
  } = useAudioPlayer()

  if (!hasTrack || !currentTrack) return null

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  const handleDownload = async () => {
    await incrementDownloads(currentTrack.id)
    window.open(currentTrack.file_url, '_blank', 'noopener')
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/95">
      {/* Тонкий прогресс-бар сверху (мобильный акцент) */}
      <div className="h-0.5 w-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full bg-emerald-500 transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6 lg:px-8">
        {/* Обложка + название */}
        <div className="flex min-w-0 items-center gap-3 sm:w-64 lg:w-72">
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-md">
            <Music size={18} />
            {loading && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/40">
                <Loader2 size={16} className="animate-spin" />
              </span>
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white" title={currentTrack.title}>
              {currentTrack.title}
            </p>
            {currentTrack.description && (
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{currentTrack.description}</p>
            )}
          </div>
        </div>

        {/* Кнопки управления + прогресс */}
        <div className="flex flex-1 flex-col items-center gap-1">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Предыдущий трек"
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <SkipBack size={18} />
            </button>
            <button
              type="button"
              onClick={toggle}
              aria-label={isPlaying ? 'Пауза' : 'Слушать'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md transition hover:bg-emerald-700 active:scale-95"
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Следующий трек"
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <SkipForward size={18} />
            </button>
          </div>

          {/* Прогресс с перемоткой */}
          <div className="hidden w-full max-w-md items-center gap-2 sm:flex">
            <span className="w-10 text-right font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {formatDuration(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(currentTime, duration || 0)}
              onChange={(e) => seek(parseFloat(e.target.value))}
              aria-label="Позиция воспроизведения"
              className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-slate-200 accent-emerald-500 dark:bg-slate-700"
            />
            <span className="w-10 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {formatDuration(duration)}
            </span>
          </div>
        </div>

        {/* Громкость + действия */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="hidden items-center gap-1 md:flex">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Включить звук' : 'Выключить звук'}
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              aria-label="Громкость"
              className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-slate-200 accent-emerald-500 dark:bg-slate-700"
            />
          </div>

          <button
            type="button"
            onClick={handleDownload}
            aria-label="Скачать трек"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Download size={18} />
          </button>
          <button
            type="button"
            onClick={close}
            aria-label="Закрыть плеер"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
