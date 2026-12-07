import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LogOut,
  Pencil,
  Trash2,
  Image as ImageIcon,
  Video,
  Music,
  Archive,
  ExternalLink,
  X,
} from 'lucide-react'
import { useMediaItems } from '../hooks/useMediaItems'
import { deleteItem } from '../lib/mediaService'
import { formatFileSize, formatDate } from '../lib/utils'
import UploadForm from '../components/UploadForm'
import EditItemModal from '../components/EditItemModal'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'

const FILTERS = [
  { value: '', label: 'Все', icon: null },
  { value: 'archive', label: 'Архивы', icon: Archive },
  { value: 'photo', label: 'Фото', icon: ImageIcon },
  { value: 'video', label: 'Видео', icon: Video },
  { value: 'audio', label: 'Музыка', icon: Music },
]

const CATEGORY_LABEL = {
  archive: 'Архивы',
  photo: 'Фото',
  video: 'Видео',
  audio: 'Музыка',
}

const CATEGORY_ICON = {
  archive: Archive,
  photo: ImageIcon,
  video: Video,
  audio: Music,
}

const CATEGORY_BADGE = {
  archive: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  photo: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
  video: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  audio: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
}

/**
 * Главная страница админ-панели: загрузка + таблица материалов.
 * @param {{ auth: { user: object, logout: () => Promise<void> } }} props
 */
export default function AdminDashboard({ auth }) {
  const { user, logout } = auth
  const navigate = useNavigate()

  const [filter, setFilter] = useState('')
  const [editingItem, setEditingItem] = useState(null)
  const [deletingItem, setDeletingItem] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const { items, loading, error, refresh } = useMediaItems({ category: filter || null })

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const confirmDelete = async () => {
    if (!deletingItem) return
    setDeleteLoading(true)
    try {
      await deleteItem(deletingItem)
      setDeletingItem(null)
      refresh()
    } catch (err) {
      alert(err.message)
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent">
      {/* Шапка админки */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
              <Archive size={18} />
            </span>
            <div>
              <h1 className="text-sm font-bold text-slate-900 dark:text-white">Админ-панель</h1>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#/"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ExternalLink size={15} />
              <span className="hidden sm:inline">На сайт</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-red-50 hover:text-red-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-red-950/40 dark:hover:text-red-400"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        </div>
      </header>

      {/* Основной контент */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          {/* Форма загрузки */}
          <aside className="h-fit lg:sticky lg:top-6">
            <UploadForm onUploaded={refresh} />
          </aside>

          {/* Список материалов */}
          <section>
            {/* Фильтры по разделам */}
            <div className="mb-4 flex flex-wrap gap-2">
              {FILTERS.map((f) => {
                const Icon = f.icon
                const active = filter === f.value
                return (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setFilter(f.value)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {Icon && <Icon size={15} />}
                    {f.label}
                  </button>
                )
              })}
            </div>

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                {error}
              </div>
            ) : loading ? (
              <LoadingState message="Загрузка материалов…" />
            ) : items.length === 0 ? (
              <EmptyState
                title="Материалов нет"
                description="Загрузите первый файл через форму слева."
                icon={Archive}
              />
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                {/* Таблица — десктоп */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-medium">Название</th>
                        <th className="px-4 py-3 font-medium">Раздел</th>
                        <th className="px-4 py-3 font-medium">Размер</th>
                        <th className="px-4 py-3 font-medium">Дата</th>
                        <th className="px-4 py-3 text-right font-medium">Действия</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {items.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="max-w-xs px-4 py-3">
                            <p className="truncate font-medium text-slate-900 dark:text-white" title={item.title}>
                              {item.title}
                            </p>
                            {item.tags?.length > 0 && (
                              <p className="truncate text-xs text-slate-400">{item.tags.map((t) => '#' + t).join(' ')}</p>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_BADGE[item.category]}`}>
                              {CATEGORY_LABEL[item.category]}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{formatFileSize(item.file_size)}</td>
                          <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{formatDate(item.created_at)}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1">
                              <a
                                href={item.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                                title="Открыть"
                              >
                                <ExternalLink size={15} />
                              </a>
                              <button
                                type="button"
                                onClick={() => setEditingItem(item)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                                title="Редактировать"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingItem(item)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                                title="Удалить"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Карточки — мобильный */}
                <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
                  {items.map((item) => {
                    const CatIcon = CATEGORY_ICON[item.category]
                    return (
                      <div key={item.id} className="flex items-center gap-3 p-3">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${CATEGORY_BADGE[item.category]}`}>
                          <CatIcon size={18} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{item.title}</p>
                          <p className="text-xs text-slate-400">
                            {formatFileSize(item.file_size)} · {formatDate(item.created_at)}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingItem(item)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingItem(item)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Модалка редактирования */}
      {editingItem && (
        <EditItemModal
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSaved={refresh}
        />
      )}

      {/* Подтверждение удаления */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setDeletingItem(null)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X size={18} />
            </button>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Удалить материал?</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Файл <span className="font-medium text-slate-700 dark:text-slate-200">{deletingItem.title}</span> будет
              удалён из базы данных и хранилища. Это действие необратимо.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleteLoading}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-95 disabled:opacity-50"
              >
                <Trash2 size={15} />
                {deleteLoading ? 'Удаление…' : 'Удалить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
