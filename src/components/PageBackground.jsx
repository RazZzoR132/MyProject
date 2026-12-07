import { useLocation } from 'react-router-dom'
import { useCustomizer } from '../context/CustomizerContext'
import { PAGE_BACKGROUNDS, getBackgroundKey } from '../config/backgrounds'

/**
 * Глобальный граффити-фон страницы.
 * Рендерится один раз над роутером (fixed, за контентом) и меняется
 * при переходе между разделами. Затемнение настраивается пользователем.
 */
export default function PageBackground() {
  const { pathname } = useLocation()
  const { backgrounds, intensity } = useCustomizer()

  if (!backgrounds) return null

  const key = getBackgroundKey(pathname)
  const url = PAGE_BACKGROUNDS[key]

  // Сила затемнения: 0 → 0.35, 100 → 0.92
  const overlay = 0.35 + (intensity / 100) * 0.57

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-slate-950">
      {/* Слой изображения — плавно появляется при смене страницы */}
      <div
        key={key}
        className="koda-bg-image absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url("${url}")` }}
      />

      {/* Затемнение под светлую тему */}
      <div
        className="absolute inset-0 bg-slate-100 dark:hidden"
        style={{ opacity: overlay }}
      />

      {/* Затемнение под тёмную тему */}
      <div
        className="absolute inset-0 hidden bg-slate-950 dark:block"
        style={{ opacity: overlay }}
      />

      {/* Виньетка по краям для глубины */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(2,6,23,0.55)_100%)]" />
    </div>
  )
}
