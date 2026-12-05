import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Archive, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMediaItems } from '../hooks/useMediaItems'
import FileCard from '../components/FileCard'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'

const ITEMS_PER_PAGE = 12

export default function ArchivePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const page = parseInt(searchParams.get('p') || '1', 10) || 1

  const { items, loading, error, refresh } = useMediaItems({
    category: 'archive',
    search: query,
  })

  const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE))
  const safePage = Math.min(page, totalPages)

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return items.slice(start, start + ITEMS_PER_PAGE)
  }, [items, safePage])

  const goToPage = useCallback(
    (p) => {
      const clamped = Math.max(1, Math.min(p, totalPages))
      const params = new URLSearchParams(searchParams)
      if (clamped > 1) params.set('p', String(clamped))
      else params.delete('p')
      setSearchParams(params, { replace: true })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [searchParams, setSearchParams, totalPages]
  )

  if (error) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center dark:border-red-900/50 dark:bg-red-950/30">
          <h2 className="text-lg font-semibold text-red-700 dark:text-red-300">Ошибка загрузки</h2>
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={refresh}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Повторить
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Заголовок + поиск */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 text-white">
              <Archive size={18} />
            </span>
            Все файлы
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {items.length} {items.length === 1 ? 'файл' : items.length < 5 ? 'файла' : 'файлов'} в архиве
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.target
            const q = form.q.value
            const params = new URLSearchParams(searchParams)
            if (q.trim()) params.set('q', q.trim())
            else params.delete('q')
            params.delete('p')
            setSearchParams(params, { replace: true })
          }}
          className="relative"
        >
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Поиск файлов…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900 sm:w-64"
          />
        </form>
      </div>

      {loading ? (
        <LoadingState message="Загрузка файлов…" />
      ) : pageItems.length === 0 ? (
        <EmptyState
          title={query ? 'Ничего не найдено' : 'Архив пуст'}
          description={query ? 'Попробуйте изменить поисковый запрос.' : 'Загрузите первый файл через админ-панель.'}
          icon={query ? Search : Archive}
        />
      ) : (
        <>
          {/* Сетка карточек */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pageItems.map((item) => (
              <FileCard key={item.id} item={item} />
            ))}
          </div>

          {/* Пагинация */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronLeft size={16} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 2)
                .reduce((acc, p) => {
                  const prev = acc[acc.length - 1]
                  if (typeof prev === 'number' && p - prev === 1) {
                    acc[acc.length - 1] = p
                  } else if (typeof prev === 'number' && p - prev === 2) {
                    acc.push('…', p)
                  } else {
                    acc.push(p)
                  }
                  return acc
                }, [])
                .map((p, i) =>
                  p === '…' ? (
                    <span key={`e${i}`} className="px-2 text-slate-400">
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      onClick={() => goToPage(p)}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition ${
                        p === safePage
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
