/**
 * Форматирует секунды в mm:ss (или h:mm:ss).
 */
export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const s = Math.floor(seconds % 60)
  const m = Math.floor((seconds / 60) % 60)
  const h = Math.floor(seconds / 3600)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

/**
 * Форматирует ISO-дату в читаемый вид (ru-RU).
 */
export function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Утилита для форматирования размера файла в человекочитаемый вид.
 * @param {number} bytes — размер в байтах
 * @returns {string} — например "12.5 MB"
 */
export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  const value = bytes / Math.pow(1024, i)
  return `${value.toFixed(i === 0 ? 0 : 2)} ${units[i]}`
}

/**
 * Определяет иконку (имя класса lucide) по расширению файла.
 * @param {string} ext — расширение без точки (например 'zip', 'pdf')
 * @returns {string} — имя иконки из lucide-react
 */
export function getFileIcon(ext) {
  const e = (ext || '').toLowerCase()
  const map = {
    // Архивы
    zip: 'package',
    rar: 'package',
    '7z': 'package',
    tar: 'package',
    gz: 'package',
    // Документы
    pdf: 'file-text',
    doc: 'file-text',
    docx: 'file-text',
    txt: 'file-text',
    odt: 'file-text',
    xls: 'spreadsheet',
    xlsx: 'spreadsheet',
    csv: 'spreadsheet',
    ppt: 'presentation',
    pptx: 'presentation',
    // Программы
    exe: 'terminal-square',
    msi: 'terminal-square',
    dmg: 'terminal-square',
    app: 'terminal-square',
    sh: 'terminal-square',
    bat: 'terminal-square',
    // Изображения
    jpg: 'image',
    jpeg: 'image',
    png: 'image',
    webp: 'image',
    gif: 'image',
    svg: 'image',
    bmp: 'image',
    ico: 'image',
    // Видео
    mp4: 'video',
    webm: 'video',
    mov: 'video',
    avi: 'video',
    mkv: 'video',
    // Аудио
    mp3: 'music',
    wav: 'music',
    ogg: 'music',
    flac: 'music',
    aac: 'music',
    m4a: 'music',
    wma: 'music',
    // Прочее
  }
  return map[e] || 'file'
}

/**
 * Возвращает цветную метку категории.
 */
export function getCategoryLabel(cat) {
  const map = {
    archive: 'Архив / Файл',
    photo: 'Фото',
    video: 'Видео',
    audio: 'Музыка',
  }
  return map[cat] || cat
}

/**
 * Возвращает цвет для категории.
 */
export function getCategoryColor(cat) {
  const map = {
    archive: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
    photo: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    video: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
    audio: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  }
  return map[cat] || 'bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300'
}
