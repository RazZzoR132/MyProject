import { useEffect, useCallback } from 'react'
import { X, ChevronLeft, ChevronRight, Download, Calendar, HardDrive, Eye } from 'lucide-react'
import { incrementDownloads } from '../hooks/useMediaItems'
import { formatFileSize, formatDate } from '../lib/utils'

/**
 * Полноэкранный просмотрщик фото.
 * Листание стрелками, закрытие Escape.
 */
export default function Lightbox({ items, index, onClose, onNavigate }) {
  const item = items[index]

  const go = useCallback(
    (delta) => {
      const next = (index + delta + items.length) % items.length
      onNavigate(next)
    },
    [index, items.length, onNavigate]
  )

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'ArrowRight') go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, go])

  // Блокировка прокрутки фона
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const handleDownload = async () => {
    await incrementDownloads(item.id)
    window.open(item.file_url, '_blank', 'noopener')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {/* Кнопка закрытия */}
      <button
        type="button"
        onClick={() => onClose()}
        className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
        aria-label="Закрыть"
      >
        <X size={22} />
      </button>

      {/* Счётчик */}
      <div className="absolute top-4 left-4 z-10 rounded-full bg-black/50 px-3 py-1 text-sm font-medium text-white">
        {index + 1} / {items.length}
      </div>

      {/* Кнопки навигации */}
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            className="absolute left-2 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
            aria-label="Предыдущее фото"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className="absolute right-2 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
            aria-label="Следующее фото"
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}

      {/* Изображение */}
      <div className="relative flex max-h-[80vh] max-w-full items-center justify-center p-4 md:max-h-[85vh]">
        <img
          src={item.file_url}
          alt={item.title}
          className="max-h-[80vh] max-w-full rounded-lg object-contain shadow-2xl md:max-h-[85vh]"
        />
      </div>

      {/* Информационная панель */}
      <div className="absolute bottom-0 inset-x-0 border-t border-white/10 bg-black/60 p-4 md:p-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">{item.title}</h3>
              {item.description && (
                <p className="mt-0.5 text-sm text-slate-300">{item.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-700 active:scale-95"
            >
              <Download size={15} />
              Скачать оригинал
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Calendar size={13} />
              {formatDate(item.created_at)}
            </span>
            <span className="inline-flex items-center gap-1">
              <HardDrive size={13} />
              {formatFileSize(item.file_size)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye size={13} />
              {item.downloads || 0} {item.downloads === 1 ? 'скачивание' : 'скачиваний'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
