'use client'

const DEFAULT_PALETTE = [
  '#0f172a',
  '#ffffff',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#10b981',
  '#06b6d4',
  '#3b82f6',
  '#6366f1',
  '#a855f7',
  '#ec4899',
  '#64748b',
]

type ColorPickerGridProps = {
  label: string
  value: string
  onChange: (color: string) => void
  palette?: string[]
}

export function ColorPickerGrid({
  label,
  value,
  onChange,
  palette = DEFAULT_PALETTE,
}: ColorPickerGridProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          {label}
        </span>
        <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-zinc-400">
          <span className="font-mono uppercase">{value}</span>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`Custom ${label}`}
            className="h-5 w-6 cursor-pointer rounded border border-slate-300 bg-transparent p-0 dark:border-zinc-600"
          />
        </label>
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {palette.map((color) => (
          <button
            key={color}
            type="button"
            title={color}
            aria-label={`${label} ${color}`}
            onClick={() => onChange(color)}
            className={`h-7 w-full cursor-pointer rounded-md border border-slate-300 transition hover:scale-105 dark:border-zinc-600 ${
              value.toLowerCase() === color.toLowerCase()
                ? 'ring-2 ring-teal-500 ring-offset-1 dark:ring-offset-zinc-900'
                : ''
            }`}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </div>
  )
}
