import { Loader2 } from 'lucide-react'
import { useAdminAuth } from '../hooks/useAdminAuth'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'

/**
 * Точка входа /admin.
 * Показывает форму входа, если нет сессии, иначе — панель управления.
 */
export default function AdminPage() {
  const auth = useAdminAuth()

  if (auth.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <Loader2 size={32} className="animate-spin text-indigo-500" />
          <p className="text-sm">Проверка сессии…</p>
        </div>
      </div>
    )
  }

  if (!auth.user) {
    return <AdminLogin auth={auth} />
  }

  return <AdminDashboard auth={auth} />
}
