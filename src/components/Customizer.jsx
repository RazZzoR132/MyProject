import { Palette, Sparkles, X, Image as ImageIcon, MousePointerClick, RotateCcw, Check } from 'lucide-react'
import { useCustomizer, ACCENTS } from '../context/CustomizerContext'
import { useAudioPlayer } from '../context/AudioPlayerContext'

/**
 * Плавающая кнопка «Оформление» + панель кастомизации:
 * акцентный цвет, граффити-фоны, эффекты нажатия и сила затемнения.
 */
export default function Customizer() {
  const {
    accent,
    setAccent,
    effects,
    setEffects,
    backgrounds,
    setBackgrounds,
    intensity,
    setIntensity,
    reset,
    isOpen,
    toggle,
    close,
  } = useCustomizer()
  const { hasTrack } = useAudioPlayer()

  return (
    <>
      {/* Кнопка-кастомайзер */}
      <button
        type="button"
        onClick={toggle}
        aria-label="Настроить оформление"
        aria-expanded={isOpen}
        className={`no-ripple fixed right-4 z-[60] flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-500/40 ring-1 ring-white/20 transition hover:scale-105 hover:bg-indigo-700 active:scale-95 ${
          hasTrack ? 'bottom-24' : 'bottom-6'
        }`}
      >
        <Palette size={20} />
        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-indigo-600 shadow">
          <Sparkles size={10} />
        </span>
      </button>

      {/* Панель настроек */}
      {isOpen && (
        <>
          {/* Клик по фону закрывает */}
          <button
            type="button"
            aria-label="Закрыть настройки"
            onClick={close}
            className="no-ripple fixed inset-0 z-[58] cursor-default bg-slate-950/20 backdrop-blur-[1px]"
          />
          <div
            className={`fixed right-4 z-[59] w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95 ${
              hasTrack ? 'bottom-40' : 'bottom-20'
            }`}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Palette size={16} className="text-indigo-500" />
                Оформление сайта
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label="Закрыть"
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X size={16} />
              </button>
            </div>

            {/* Акцентный цвет */}
            <div className="mb-4">
              <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">Акцентный цвет</p>
              <div className="grid grid-cols-7 gap-1.5">
                {Object.entries(ACCENTS).map(([key, value]) => {
                  const active = accent === key
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setAccent(key)}
                      title={value.label}
                      aria-label={value.label}
                      aria-pressed={active}
                      className={`flex h-8 w-8 items-center justify-center rounded-full transition hover:scale-110 ${
                        active ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900' : ''
                      }`}
                      style={{ backgroundColor: value.swatch }}
                    >
                      {active && <Check size={14} className="text-white" />}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Переключатели */}
            <div className="space-y-1.5">
              <ToggleRow
                icon={ImageIcon}
                label="Граффити-фоны"
                hint="Фоновые изображения разделов"
                checked={backgrounds}
                onChange={setBackgrounds}
              />
              <ToggleRow
                icon={MousePointerClick}
                label="Эффекты нажатия"
                hint="Волна и подсветка при клике"
                checked={effects}
                onChange={setEffects}
              />
            </div>

            {/* Сила затемнения */}
            <div className={`mt-4 transition-opacity ${backgrounds ? '' : 'pointer-events-none opacity-40'}`}>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Затемнение фона</span>
                <span className="text-xs font-semibold text-indigo-500">{intensity}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-indigo-500 dark:bg-slate-700"
                aria-label="Сила затемнения фона"
              />
            </div>

            <button
              type="button"
              onClick={reset}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw size={13} />
              Сбросить настройки
            </button>
          </div>
        </>
      )}
    </>
  )
}

function ToggleRow({ icon: Icon, label, hint, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-3 rounded-lg px-1 py-1.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
          checked
            ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
            : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
        }`}
      >
        <Icon size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">{label}</span>
        <span className="block text-[11px] text-slate-400 dark:text-slate-500">{hint}</span>
      </span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${
          checked ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
            checked ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  )
}
