import { useState, useRef, useCallback } from 'react'
import { UploadCloud, X, Check, AlertCircle, Image, Video, Music, Archive } from 'lucide-react'
import { uploadFile, detectCategory } from '../lib/mediaService'
import { formatFileSize } from '../lib/utils'

const CATEGORIES = [
  { value: 'archive', label: 'Архивы / Файлы', icon: Archive, color: 'indigo' },
  { value: 'photo', label: 'Фотогалерея', icon: Image, color: 'violet' },
  { value: 'video', label: 'Видео', icon: Video, color: 'rose' },
  { value: 'audio', label: 'Музыка', icon: Music, color: 'emerald' },
]

const STATUS = {
  idle: 'idle',
  uploading: 'uploading',
  success: 'success',
  error: 'error',
}

/**
 * Форма загрузки файла с drag-and-drop, автоопределением категории,
 * метаполем и прогресс-баром.
 */
export default function UploadForm({ onUploaded }) {
  const [dragActive, setDragActive] = useState(false)
  const [file, setFile] = useState(null)
  const [category, setCategory] = useState('archive')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [status, setStatus] = useState(STATUS.idle)
  const [progress, setProgress] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')
  const inputRef = useRef(null)

  const reset = useCallback(() => {
    setFile(null)
    setTitle('')
    setDescription('')
    setTags('')
    setCategory('archive')
    setStatus(STATUS.idle)
    setProgress(0)
    setErrorMsg('')
    if (inputRef.current) inputRef.current.value = ''
  }, [])

  /** Установка файла + автоопределение категории и названия */
  const handleFile = useCallback((selected) => {
    if (!selected) return
    setFile(selected)
    setStatus(STATUS.idle)
    setErrorMsg('')
    // Автоопределение раздела
    setCategory(detectCategory(selected))
    // Название из имени файла (без расширения), только если поле пустое
    const base = selected.name.replace(/\.[^.]+$/, '')
    setTitle((prev) => prev || base)
  }, [])

  const onDrop = useCallback(
    (e) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)
      const dropped = e.dataTransfer.files?.[0]
      if (dropped) handleFile(dropped)
    },
    [handleFile]
  )

  const onDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(true)
  }

  const onDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file) return

    setStatus(STATUS.uploading)
    setErrorMsg('')
    setProgress(0)

    // Имитация плавного прогресса (реального события загрузки у supabase-js нет)
    const progressTimer = setInterval(() => {
      setProgress((p) => (p < 90 ? p + Math.random() * 15 : p))
    }, 200)

    try {
      await uploadFile(
        file,
        { title: title || file.name, description, category, tags },
        (p) => setProgress(p)
      )
      clearInterval(progressTimer)
      setProgress(100)
      setStatus(STATUS.success)
      onUploaded?.()
      // Через секунду сбросить форму
      setTimeout(reset, 1500)
    } catch (err) {
      clearInterval(progressTimer)
      setStatus(STATUS.error)
      setErrorMsg(err.message)
    }
  }

  const isUploading = status === STATUS.uploading

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Загрузка файла</h3>

      {/* Drag-and-drop зона */}
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => !isUploading && inputRef.current?.click()}
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
          dragActive
            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30'
            : file
            ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-600'
            : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-indigo-600'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
          disabled={isUploading}
        />

        {file ? (
          <div className="flex w-full items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
              <Check size={20} />
            </span>
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{file.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{formatFileSize(file.size)}</p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                reset()
              }}
              className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <>
            <UploadCloud size={32} className="mb-2 text-slate-400" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Перетащите файл сюда или нажмите
            </p>
            <p className="mt-1 text-xs text-slate-400">Тип раздела определится автоматически</p>
          </>
        )}
      </div>

      {/* Метаданные */}
      {file && (
        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Название
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isUploading}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Описание
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isUploading}
              rows={2}
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Теги (через запятую)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              disabled={isUploading}
              placeholder="работа, отчет, 2026"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Выбор раздела */}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Раздел <span className="text-slate-400">(определён автоматически, можно изменить)</span>
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon
                const selected = category === cat.value
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    disabled={isUploading}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium transition ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    <Icon size={14} />
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Прогресс-бар */}
      {isUploading && (
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Загрузка…</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full bg-indigo-500 transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Успех / ошибка */}
      {status === STATUS.success && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
          <Check size={16} />
          Файл успешно загружен
        </div>
      )}
      {status === STATUS.error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Кнопка загрузки */}
      {file && (
        <button
          type="submit"
          disabled={isUploading || status === STATUS.success}
          className="mt-4 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? 'Загрузка…' : 'Загрузить'}
        </button>
      )}
    </form>
  )
}
