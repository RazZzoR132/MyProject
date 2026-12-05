import { Loader2 } from 'lucide-react'

export default function LoadingState({ message = 'Загрузка...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-slate-400 dark:text-slate-500">
      <Loader2 size={36} className="mb-4 animate-spin text-indigo-500" />
      <p className="text-sm">{message}</p>
    </div>
  )
}
