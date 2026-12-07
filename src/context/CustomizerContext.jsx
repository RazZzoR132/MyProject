import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

/**
 * Контекст кастомизации интерфейса.
 * Хранит акцентный цвет, включение фонов-граффити и эффектов нажатия.
 * Все настройки сохраняются в localStorage.
 */

const CustomizerContext = createContext()

const STORAGE_KEY = 'media-portal-customizer'

/**
 * Пресеты акцентных цветов.
 * `scale` — полная палитра оттенков, которой мы переопределяем
 * стандартную палитру `indigo` из Tailwind. Все элементы, использующие
 * `indigo-*` (кнопки, ссылки, активные пункты меню, спиннеры), мгновенно
 * перекрашиваются в выбранный акцент.
 */
export const ACCENTS = {
  indigo: {
    label: 'Индиго',
    swatch: '#6366f1',
    scale: {
      50: '#eef2ff',
      100: '#e0e7ff',
      200: '#c7d2fe',
      300: '#a5b4fc',
      400: '#818cf8',
      500: '#6366f1',
      600: '#4f46e5',
      700: '#4338ca',
      800: '#3730a3',
      900: '#312e81',
      950: '#1e1b4b',
    },
  },
  violet: {
    label: 'Фиолетовый',
    swatch: '#8b5cf6',
    scale: {
      50: '#f5f3ff',
      100: '#ede9fe',
      200: '#ddd6fe',
      300: '#c4b5fd',
      400: '#a78bfa',
      500: '#8b5cf6',
      600: '#7c3aed',
      700: '#6d28d9',
      800: '#5b21b6',
      900: '#4c1d95',
      950: '#2e1065',
    },
  },
  emerald: {
    label: 'Изумрудный',
    swatch: '#10b981',
    scale: {
      50: '#ecfdf5',
      100: '#d1fae5',
      200: '#a7f3d0',
      300: '#6ee7b7',
      400: '#34d399',
      500: '#10b981',
      600: '#059669',
      700: '#047857',
      800: '#065f46',
      900: '#064e3b',
      950: '#022c22',
    },
  },
  rose: {
    label: 'Розовый',
    swatch: '#f43f5e',
    scale: {
      50: '#fff1f2',
      100: '#ffe4e6',
      200: '#fecdd3',
      300: '#fda4af',
      400: '#fb7185',
      500: '#f43f5e',
      600: '#e11d48',
      700: '#be123c',
      800: '#9f1239',
      900: '#881337',
      950: '#4c0519',
    },
  },
  amber: {
    label: 'Янтарный',
    swatch: '#f59e0b',
    scale: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      700: '#b45309',
      800: '#92400e',
      900: '#78350f',
      950: '#451a03',
    },
  },
  sky: {
    label: 'Небесный',
    swatch: '#0ea5e9',
    scale: {
      50: '#f0f9ff',
      100: '#e0f2fe',
      200: '#bae6fd',
      300: '#7dd3fc',
      400: '#38bdf8',
      500: '#0ea5e9',
      600: '#0284c7',
      700: '#0369a1',
      800: '#075985',
      900: '#0c4a6e',
      950: '#082f49',
    },
  },
  fuchsia: {
    label: 'Фуксия',
    swatch: '#d946ef',
    scale: {
      50: '#fdf4ff',
      100: '#fae8ff',
      200: '#f5d0fe',
      300: '#f0abfc',
      400: '#e879f9',
      500: '#d946ef',
      600: '#c026d3',
      700: '#a21caf',
      800: '#86198f',
      900: '#701a75',
      950: '#4a044e',
    },
  },
}

export const DEFAULT_SETTINGS = {
  accent: 'indigo',
  effects: true, // эффекты нажатия (ripple)
  backgrounds: true, // граффити-фоны страниц
  intensity: 65, // сила затемнения фона (0–100)
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      accent: ACCENTS[parsed.accent] ? parsed.accent : DEFAULT_SETTINGS.accent,
      intensity:
        typeof parsed.intensity === 'number'
          ? Math.min(100, Math.max(0, parsed.intensity))
          : DEFAULT_SETTINGS.intensity,
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function CustomizerProvider({ children }) {
  const [settings, setSettings] = useState(loadSettings)
  const [isOpen, setIsOpen] = useState(false)

  const { accent, effects, backgrounds, intensity } = settings

  // Применяем акцентную палитру и флаги к <html> + сохраняем в localStorage.
  useEffect(() => {
    const root = document.documentElement
    const scale = (ACCENTS[accent] || ACCENTS.indigo).scale
    Object.entries(scale).forEach(([shade, hex]) => {
      root.style.setProperty(`--color-indigo-${shade}`, hex)
    })

    root.classList.toggle('fx-on', effects)
    root.dataset.backgrounds = backgrounds ? 'on' : 'off'

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // localStorage может быть недоступен (приватный режим) — не критично
    }
  }, [accent, effects, backgrounds, intensity, settings])

  const update = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const setAccent = useCallback((value) => update({ accent: value }), [update])
  const setEffects = useCallback((value) => update({ effects: value }), [update])
  const setBackgrounds = useCallback((value) => update({ backgrounds: value }), [update])
  const setIntensity = useCallback((value) => update({ intensity: value }), [update])

  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), [])

  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  const toggle = useCallback(() => setIsOpen((v) => !v), [])

  const value = useMemo(
    () => ({
      ...settings,
      setAccent,
      setEffects,
      setBackgrounds,
      setIntensity,
      reset,
      isOpen,
      open,
      close,
      toggle,
    }),
    [settings, setAccent, setEffects, setBackgrounds, setIntensity, reset, isOpen, open, close, toggle]
  )

  return <CustomizerContext.Provider value={value}>{children}</CustomizerContext.Provider>
}

export function useCustomizer() {
  const ctx = useContext(CustomizerContext)
  if (!ctx) throw new Error('useCustomizer must be used within CustomizerProvider')
  return ctx
}
