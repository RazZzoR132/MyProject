import {
  Package,
  FileText,
  FileSpreadsheet,
  Presentation,
  TerminalSquare,
  Image as ImageIcon,
  Video,
  Music,
  File,
  Download,
  Calendar,
  HardDrive,
} from 'lucide-react'
import { formatFileSize, getFileIcon } from '../lib/utils'
import { incrementDownloads } from '../hooks/useMediaItems'

// Карта иконок lucide
const ICONS = {
  package: Package,
  'file-text': FileText,
  spreadsheet: FileSpreadsheet,
  presentation: Presentation,
  'terminal-square': TerminalSquare,
  image: ImageIcon,
  video: Video,
  music: Music,
  file: File,
}

/**
 * Форматирует дату в читаемый вид (ru-RU).
 */
function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Карточка файла/архива.
 */
export default function FileCard({ item }) {
  const IconComponent = ICONS[getFileIcon(item.file_ext)] || File
  const ext = (item.file_ext || '').toUpperCase()

  const handleDownload = async () => {
    // Увеличиваем счётчик и открываем ссылку
    await incrementDownloads(item.id)
    window.open(item.file_url, '_blank', 'noopener')
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700">
      {/* Иконка типа */}
      <div className="flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 py-8 dark:from-slate-800/50 dark:to-slate-900">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-indigo-500 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 dark:text-indigo-400">
          <IconComponent size={30} />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        {/* Название */}
        <h3
          className="line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white"
          title={item.title}
        >
          {item.title}
        </h3>

        {/* Описание */}
        {item.description && (
          <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
            {item.description}
          </p>
        )}

        {/* Метаданные */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          {ext && (
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {ext}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <HardDrive size={12} />
            {formatFileSize(item.file_size)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar size={12} />
            {formatDate(item.created_at)}
          </span>
        </div>

        {/* Теги */}
        {item.tags && item.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {item.tags.slice(0, 3).map((tag, i) => (
              <span
                key={i}
                className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Низ карточки: скачивания + кнопка */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
            <Download size={13} />
            {item.downloads || 0}
          </span>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 active:scale-95"
          >
            <Download size={14} />
            Скачать
          </button>
        </div>
      </div>
    </article>
  )
}
