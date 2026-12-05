import { useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Image, Maximize2 } from 'lucide-react'
import { useMediaItems } from '../hooks/useMediaItems'
import { formatFileSize } from '../lib/utils'
import Lightbox from '../components/Lightbox'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'

export default function PhotoPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const { items, loading, error } = useMediaItems({ category: 'photo', search: query })

  const [lightboxIndex, setLightboxIndex] = useState(null)
  const isOpen = lightboxIndex !== null

  const closeLightbox = useCallback(() => setLightboxIndex(null), [])
  const navigateLightbox = useCallback((index) => setLightboxIndex(index), [])

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500 text-white">
            <Image size={18} />
          </span>
          Фотогалерея
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {items.length} {items.length === 1 ? 'изображение' : items.length < 5 ? 'изображения' : 'изображений'}
        </p>
      </div>

      {loading ? (
        <LoadingState message="Загрузка фото…" />
      ) : error ? (
        <p className="text-sm text-red-500">{error}</p>
      ) : items.length === 0 ? (
        <EmptyState
          title={query ? 'Ничего не найдено' : 'Галерея пуста'}
          description={query ? 'Попробуйте изменить поисковый запрос.' : 'Загрузите фото через админ-панель.'}
          icon={Image}
        />
      ) : (
        <div className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(i)}
              className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-xl border border-slate-200 bg-slate-100 text-left shadow-sm transition hover:shadow-lg dark:border-slate-800 dark:bg-slate-800 sm:mb-4"
            >
              <img
                src={item.file_url}
                alt={item.title}
                loading="lazy"
                className="w-full transition duration-500 group-hover:scale-105"
                style={{ display: 'block' }}
              />
              {/* Hover overlay */}
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/10 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="truncate text-sm font-semibold text-white">{item.title}</p>
                <p className="text-[11px] text-slate-300">{formatFileSize(item.file_size)}</p>
              </div>
              <span className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                <Maximize2 size={15} />
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Лайтбокс */}
      {isOpen && (
        <Lightbox
          items={items}
          index={lightboxIndex}
          onClose={closeLightbox}
          onNavigate={navigateLightbox}
        />
      )}
    </section>
  )
}
