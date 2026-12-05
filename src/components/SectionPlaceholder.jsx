import { Construction } from 'lucide-react'

/**
 * Временная заглушка раздела. Наполняется реальным содержимым
 * в последующих шагах (каталог, галерея, плееры).
 */
export default function SectionPlaceholder({ icon: Icon, title, description, accent = 'indigo' }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/50 px-6 py-20 text-center dark:border-slate-700 dark:bg-slate-900/40">
        <span className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-${accent}-500/15 text-${accent}-500`}>
          {Icon ? <Icon size={30} /> : <Construction size={30} />}
        </span>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">{title}</h1>
        <p className="mt-3 max-w-lg text-sm text-slate-500 dark:text-slate-400">{description}</p>
        <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          <Construction size={13} />
          Раздел в разработке — скоро наполним
        </span>
      </div>
    </section>
  )
}
