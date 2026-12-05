import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

/**
 * Хук управления сессией администратора.
 * @returns {{
 *   user: Session['user'] | null,
 *   loading: boolean,
 *   login: (email: string, password: string) => Promise<void>,
 *   signup: (email: string, password: string) => Promise<void>,
 *   logout: () => void,
 *   error: string | null,
 * }}
 */
export function useAdminAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!isSupabaseConfigured)
  const [error, setError] = useState(
    isSupabaseConfigured ? null : 'Supabase не настроен. Проверьте .env.'
  )

  // Проверяем текущую сессию при загрузке
  useEffect(() => {
    if (!isSupabaseConfigured) return

    const getSession = async () => {
      const { data } = await supabase.auth.getSession()
      setUser(data.session?.user ?? null)
      setLoading(false)
    }
    getSession()

    // Слушаем изменения сессии (вход/выход из другой вкладки)
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  const login = useCallback(async (email, password) => {
    setError(null)
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (authError) throw authError
    } catch (e) {
      setError(e.message || 'Ошибка входа')
      throw e
    }
  }, [])

  const signup = useCallback(async (email, password) => {
    setError(null)
    try {
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
      })
      if (authError) throw authError
    } catch (e) {
      setError(e.message || 'Ошибка регистрации')
      throw e
    }
  }, [])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  return { user, loading, error, login, signup, logout }
}
