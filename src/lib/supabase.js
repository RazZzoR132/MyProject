import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * Флаг: заданы ли переменные окружения Supabase.
 * Если нет — клиент создаётся с фиктивными значениями, чтобы приложение
 * загрузилось и показало понятное сообщение, а не упало с белым экраном.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

if (!isSupabaseConfigured) {
  console.warn(
    '⚠️ Переменные VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY не заданы. ' +
    'Создайте файл .env с вашими данными Supabase (см. .env.example).'
  )
}

/**
 * Клиент Supabase для публичных запросов (чтение файлов, фото, видео, музыки).
 * Все записи/удаления защищены RLS — только авторизованный админ.
 */
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
    },
  }
)
