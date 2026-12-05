import { useSearchParams } from 'react-router-dom'
import { Video, Download, Calendar, HardDrive, Eye } from 'lucide-react'
import { useMediaItems, incrementDownloads } from '../hooks/useMediaItems'
import { formatFileSize, formatDate } from '../lib/utils'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'

export default function VideoPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const { items, loading, error } = useMediaItems({ category: 'video', search: query })

  const handleDownload = async (item) => {
    await incrementDownloads(item.id)
    window.open(item.file_url, '_blank', 'noopener')
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500 text-white">
            <Video size={18} />
          </span>
          Видео
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {items.length} {items.length === 1 ? 'видео' : 'видео'}
        </p>
      </div>

      {loading ? (
        <LoadingState message="Загрузка видео…" />
      ) : error ? (
        <p className="text-sm text-red-500">{error}</p>
      ) : items.length === 0 ? (
        <EmptyState
          title={query ? 'Ничего не найдено' : 'Видео пока нет'}
          description={query ? 'Попробуйте изменить поисковый запрос.' : 'Загрузите видео через админ-панель.'}
          icon={Video}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <video
                src={item.file_url}
                controls
                preload="metadata"
                className="aspect-video w-full bg-black"
              />
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                {item.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1"><Calendar size={12} />{formatDate(item.created_at)}</span>
                  <span className="inline-flex items-center gap-1"><HardDrive size={12} />{formatFileSize(item.file_size)}</span>
                  <span className="inline-flex items-center gap-1"><Eye size={12} />{item.downloads || 0}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownload(item)}
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 active:scale-95"
                >
                  <Download size={14} />
                  Скачать видео
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
