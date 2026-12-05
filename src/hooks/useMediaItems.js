import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

/**
 * Хук для загрузки и поиска медиа-материалов из Supabase.
 * @param {object} options
 * @param {string|null} options.category — фильтр по категории (null = все)
 * @param {string} options.search — поисковый запрос
 * @returns {{ items: array, loading: boolean, error: string|null, refresh: function }}
 */
export function useMediaItems({ category = null, search = '' } = {}) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchItems = useCallback(async () => {
    // Supabase не настроен — показываем подсказку вместо падения
    if (!isSupabaseConfigured) {
      setLoading(false)
      setItems([])
      setError(
        'Supabase не настроен. Добавьте файл .env с VITE_SUPABASE_URL ' +
        'и VITE_SUPABASE_ANON_KEY (см. .env.example).'
      )
      return
    }

    setLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('media_items')
        .select('*')
        .order('created_at', { ascending: false })

      // Фильтр по категории
      if (category) {
        query = query.eq('category', category)
      }

      // Живой поиск по названию, описанию и тегам
      if (search.trim()) {
        const q = search.trim().toLowerCase()
        query = query.or(
          `title.ilike.%${q}%,description.ilike.%${q}%,tags.cs.{"${q}"}`
        )
      }

      const { data, error: fetchError } = await query

      if (fetchError) {
        setError(fetchError.message)
        setItems([])
      } else {
        setItems(data || [])
      }
    } catch {
      setError('Ошибка загрузки данных. Проверьте подключение к Supabase.')
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [category, search])

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  return { items, loading, error, refresh: fetchItems }
}

/**
 * Увеличивает счётчик скачиваний на сервере.
 * @param {string} itemId — UUID записи
 */
export async function incrementDownloads(itemId) {
  try {
    await supabase.rpc('increment_downloads', { item_id: itemId })
  } catch (e) {
    console.warn('Не удалось увеличить счётчик скачиваний:', e)
  }
}
