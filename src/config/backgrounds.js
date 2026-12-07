/**
 * Граффити-фоны для каждой страницы.
 * Изображения взяты из Wikimedia Commons (свободные лицензии) —
 * работают без VPN и не требуют API-ключей.
 */

const THUMB = 'https://thumb.wikimedia.org/wikipedia/commons/thumb'

// Собирает ссылку на уменьшенную (1920px) версию картинки.
const img = (path) => {
  const file = path.slice(path.lastIndexOf('/') + 1)
  return `${THUMB}/${path}/1920px-${file}`
}

export const PAGE_BACKGROUNDS = {
  archive: img('b/bf/Graffiti_-_Lisbon_-_Portugal.jpg'),
  photo: img('e/e8/Graffiti_13_on_legal_wall_of_PBS_in_T%C5%99eb%C3%AD%C4%8D%2C_T%C5%99eb%C3%AD%C4%8D_District.jpg'),
  video: img('a/a5/Graffiti_11_on_legal_wall_of_PBS_in_T%C5%99eb%C3%AD%C4%8D%2C_T%C5%99eb%C3%AD%C4%8D_District.jpg'),
  music: img('6/69/Graffiti_10_on_legal_wall_of_PBS_in_T%C5%99eb%C3%AD%C4%8D%2C_T%C5%99eb%C3%AD%C4%8D_District.jpg'),
  admin: img('8/87/Graffiti_15_on_legal_wall_of_PBS_in_T%C5%99eb%C3%AD%C4%8D%2C_T%C5%99eb%C3%AD%C4%8D_District.jpg'),
}

/**
 * Определяет ключ фона по пути роутера.
 */
export function getBackgroundKey(pathname) {
  if (pathname.startsWith('/admin')) return 'admin'
  if (pathname.startsWith('/photos')) return 'photo'
  if (pathname.startsWith('/videos')) return 'video'
  if (pathname.startsWith('/music')) return 'music'
  return 'archive'
}
