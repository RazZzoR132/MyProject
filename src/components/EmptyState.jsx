import { FolderOpen } from 'lucide-react'

/**
 * Пустое состояние — когда нет результатов поиска или каталог пуст.
 */
export default function EmptyState({ title, description, icon: Icon }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        {Icon ? <Icon size={30} /> : <FolderOpen size={30} />}
      </span>
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-400 dark:text-slate-500">
        {description}
      </p>
    </div>
  )
}
