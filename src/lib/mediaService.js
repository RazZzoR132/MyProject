import { supabase } from './supabase'

const BUCKET = 'media'

/** Расширения по категориям */
const EXT_BY_CATEGORY = {
  photo: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'ico'],
  video: ['mp4', 'webm', 'mov', 'avi', 'mkv', 'm4v'],
  audio: ['mp3', 'wav', 'ogg', 'flac', 'aac', 'm4a', 'wma', 'opus'],
  archive: ['zip', 'rar', '7z', 'tar', 'gz', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'exe', 'msi', 'dmg', 'iso', 'apk'],
}

/**
 * Автоопределение категории файла по MIME-типу и расширению.
 * @param {File} file
 * @returns {'archive'|'photo'|'video'|'audio'}
 */
export function detectCategory(file) {
  const ext = getExt(file.name)
  const mime = (file.type || '').toLowerCase()

  if (mime.startsWith('image/') || EXT_BY_CATEGORY.photo.includes(ext)) return 'photo'
  if (mime.startsWith('video/') || EXT_BY_CATEGORY.video.includes(ext)) return 'video'
  if (mime.startsWith('audio/') || EXT_BY_CATEGORY.audio.includes(ext)) return 'audio'
  return 'archive'
}

/** Получить расширение без точки (в нижнем регистре) */
export function getExt(filename) {
  const parts = (filename || '').split('.')
  return parts.length > 1 ? parts.pop().toLowerCase() : ''
}

/**
 * Генерирует уникальный путь в бакете: category/timestamp_uuid_name.ext
 */
function buildStoragePath(file, category) {
  const ext = getExt(file.name)
  // Имя без расширения + безопасные символы
  const base = file.name
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .slice(0, 60)
  const uuid = crypto.randomUUID().slice(0, 8)
  return `${category}/${Date.now()}_${uuid}_${base}${ext ? '.' + ext : ''}`
}

/**
 * Загрузка файла в Supabase Storage + создание записи в БД.
 * @param {File} file — объект файла
 * @param {object} metadata — { title, description, category, tags }
 * @param {(progress: number) => void} onProgress — 0..100
 * @returns {Promise<object>} — созданная запись
 */
export async function uploadFile(file, metadata, onProgress) {
  const category = metadata.category || detectCategory(file)
  const path = buildStoragePath(file, category)
  const ext = getExt(file.name)

  // 1. Загрузка в Storage
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'application/octet-stream',
    })

  if (uploadError) {
    throw new Error(`Ошибка загрузки файла: ${uploadError.message}`)
  }

  // 2. Публичный URL
  const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path)
  const fileUrl = urlData.publicUrl

  // 3. Запись метаданных в БД
  const tags = (metadata.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  const { data: record, error: insertError } = await supabase
    .from('media_items')
    .insert({
      title: metadata.title || file.name,
      description: metadata.description || '',
      category,
      tags,
      file_path: path,
      file_url: fileUrl,
      file_size: file.size,
      mime_type: file.type || 'application/octet-stream',
      file_ext: ext,
    })
    .select()
    .single()

  if (insertError) {
    // Откатываем загруженный файл, если БД отказала
    await supabase.storage.from(BUCKET).remove([path])
    throw new Error(`Ошибка сохранения метаданных: ${insertError.message}`)
  }

  onProgress?.(100)
  return record
}

/**
 * Обновление метаданных записи (без изменения файла).
 */
export async function updateItem(id, metadata) {
  const tags = (metadata.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  const { data, error } = await supabase
    .from('media_items')
    .update({
      title: metadata.title,
      description: metadata.description || '',
      category: metadata.category,
      tags,
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(`Ошибка обновления: ${error.message}`)
  return data
}

/**
 * Удаление записи из БД и файла из Storage.
 */
export async function deleteItem(item) {
  // Сначала удаляем запись из БД
  const { error: dbError } = await supabase
    .from('media_items')
    .delete()
    .eq('id', item.id)

  if (dbError) throw new Error(`Ошибка удаления записи: ${dbError.message}`)

  // Затем удаляем файл из Storage (ошибку не критично)
  if (item.file_path) {
    await supabase.storage.from(BUCKET).remove([item.file_path])
  }
}
