import { useEffect } from 'react'
import { useCustomizer } from '../context/CustomizerContext'

/**
 * Глобальный эффект Ripple при нажатии.
 * При pointerdown на кнопке/ссылке создаёт расширяющийся кружок
 * цвета `currentColor` элемента.
 */
export default function ClickEffects() {
  const { effects } = useCustomizer()

  useEffect(() => {
    if (!effects) return

    const handleClick = (e) => {
      // Игнорируем отключённые элементы и некликабельные теги
      const target = e.target
      if (target.closest('.no-ripple')) return
      if (target.closest('button, a, [role="button"], .ripple-host')) {
        const el = target.closest('button, a, [role="button"], .ripple-host')
        if (!el || el.disabled) return

        // Позиционируем родителя, чтобы волна рисовалась внутри него
        const cs = getComputedStyle(el)
        if (cs.position === 'static') {
          el.style.position = 'relative'
        }

        // Не ставим overflow:hidden на элементы с transform (например, центрированные кнопки)
        const hasTransform =
          cs.transform !== 'none' &&
          cs.transform !== 'initial' &&
          cs.transform !== 'matrix(1, 0, 0, 1, 0, 0)'
        if (!hasTransform) {
          el.style.overflow = 'hidden'
        }

        const rect = el.getBoundingClientRect()
        const size = Math.max(rect.width, rect.height) * 1.2
        const x = e.clientX - rect.left - size / 2
        const y = e.clientY - rect.top - size / 2

        const span = document.createElement('span')
        span.className = 'koda-ripple'
        span.style.width = span.style.height = `${size}px`
        span.style.left = `${x}px`
        span.style.top = `${y}px`
        span.style.position = 'absolute'
        span.style.borderRadius = '9999px'
        span.style.pointerEvents = 'none'
        span.style.transform = 'scale(0)'
        span.style.opacity = '0.4'
        span.style.animation = 'koda-ripple 600ms ease-out forwards'

        // Цвет волны берём из текста элемента
        const textColor = getComputedStyle(el).color
        span.style.background = textColor

        el.appendChild(span)
        setTimeout(() => span.remove(), 650)
      }
    }

    document.addEventListener('pointerdown', handleClick, true)
    return () => document.removeEventListener('pointerdown', handleClick, true)
  }, [effects])

  return null
}
