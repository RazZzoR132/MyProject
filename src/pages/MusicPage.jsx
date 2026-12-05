import { useSearchParams } from 'react-router-dom'
import { Music, Download, Play, Pause, Loader2, Calendar, HardDrive, Eye } from 'lucide-react'
import { useMediaItems, incrementDownloads } from '../hooks/useMediaItems'
import { useAudioPlayer } from '../context/AudioPlayerContext'
import { formatFileSize, formatDate } from '../lib/utils'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'

export default function MusicPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const { items, loading, error } = useMediaItems({ category: 'audio', search: query })
  const { currentTrack, isPlaying, loading: playerLoading, playTrack } = useAudioPlayer()

  const handleDownload = async (item) => {
    await incrementDownloads(item.id)
    window.open(item.file_url, '_blank', 'noopener')
  }

  const isActive = (item) => currentTrack?.id === item.id

  if (loading) return <LoadingState message="Загрузка треков…" />
  if (error) return <p className="text-sm text-red-500">{error}</p>

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <Music size={18} />
          </span>
          Музыка
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {items.length} {items.length === 1 ? 'трек' : items.length < 5 ? 'трека' : 'треков'}
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title={query ? 'Ничего не найдено' : 'Треков пока нет'}
          description={query ? 'Попробуйте изменить поисковый запрос.' : 'Загрузите аудио через админ-панель.'}
          icon={Music}
        />
      ) : (
        <div className="space-y-2">
          {items.map((item, index) => {
            const active = isActive(item)
            return (
              <article
                key={item.id}
                className={`group flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900 sm:${
                  active
                    ? 'border-emerald-300 bg-emerald-50/50 shadow-sm dark:border-emerald-800 dark:bg-emerald-950/30'
                    : 'border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900'
                }`}
              >
                {/* Номер + кнопка Play */}
                <div className="flex items-center gap-3 sm:w-48 sm:shrink-0">
                  <button
                    type="button"
                    onClick={() => playTrack(item, items)}
                    aria-label={active && isPlaying ? 'Пауза' : 'Слушать'}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-md transition hover:scale-105 active:scale-95"
                  >
                    {active && isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
                    {active && playerLoading && <Loader2 size={18} className="absolute animate-spin" />}
                  </button>
                  <div className="min-w-0">
                    <p className={`truncate text-sm font-semibold ${active ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-900 dark:text-white'}`}>
                      {index + 1}. {item.title}
                    </p>
                    {item.description && (
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
                    )}
                  </div>
                </div>

                {/* Метаданные */}
                <div className="hidden flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 sm:flex sm:w-64 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1"><Calendar size={12} />{formatDate(item.created_at)}</span>
                  <span className="inline-flex items-center gap-1"><HardDrive size={12} />{formatFileSize(item.file_size)}</span>
                  <span className="inline-flex items-center gap-1"><Eye size={12} />{item.downloads || 0}</span>
                </div>

                {/* Кнопка скачать */}
                <button
                  type="button"
                  onClick={() => handleDownload(item)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-95"
                >
                  <Download size={14} />
                  Скачать
                </button>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
