'use client'

import { RotateCcw } from 'lucide-react'

type RangeSliderProps = {
  id?: string
  label: string
  value: number
  min: number
  max: number
  step?: number
  defaultValue?: number
  unit?: string
  trackTint?: 'temperature' | 'tint'
  onChange: (value: number) => void
  onReset?: () => void
  onInteractionStart?: () => void
  onInteractionEnd?: () => void
}

export function RangeSlider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  defaultValue = 0,
  unit = '',
  trackTint,
  onChange,
  onReset,
  onInteractionStart,
  onInteractionEnd,
}: RangeSliderProps) {
  const isModified = value !== defaultValue
  const isBipolar = min < 0 && max > 0
  const span = max - min || 1
  const pct = ((value - min) / span) * 100
  const zeroPct = ((0 - min) / span) * 100

  const fillStart = isBipolar ? Math.min(zeroPct, pct) : 0
  const fillEnd = isBipolar ? Math.max(zeroPct, pct) : pct

  const baseTrack =
    trackTint === 'temperature'
      ? 'linear-gradient(to right, rgba(59,130,246,0.28) 0%, var(--slider-track, #cbd5e1) 50%, rgba(245,158,11,0.32) 100%)'
      : trackTint === 'tint'
        ? 'linear-gradient(to right, rgba(16,185,129,0.26) 0%, var(--slider-track, #cbd5e1) 50%, rgba(236,72,153,0.28) 100%)'
        : 'var(--slider-track, #cbd5e1)'

  const trackBackground =
    fillEnd > fillStart
      ? `linear-gradient(to right, transparent 0%, transparent ${fillStart}%, var(--accent-slider, #0d9488) ${fillStart}%, var(--accent-slider, #0d9488) ${fillEnd}%, transparent ${fillEnd}%, transparent 100%), ${baseTrack}`
      : baseTrack

  return (
    <div className="group flex flex-col gap-1">
      <div className="flex items-center justify-between text-xs">
        <label
          htmlFor={id}
          className={`font-medium transition-colors ${
            isModified
              ? 'text-slate-900 dark:text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {label}
        </label>
        <div className="flex items-center gap-1">
          {isModified && onReset && (
            <button
              type="button"
              onClick={onReset}
              title={`Reset ${label}`}
              aria-label={`Reset ${label}`}
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700/70 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
          <span
            onDoubleClick={onReset}
            title={onReset ? 'Double-click to reset' : undefined}
            className={`min-w-[36px] rounded-md px-1.5 py-0.5 text-center text-[11px] tabular-nums transition ${
              isModified
                ? 'bg-teal-50 font-semibold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300'
                : 'font-medium text-slate-400 dark:text-slate-500'
            }`}
          >
            {value > 0 && min < 0 ? `+${value}` : value}
            {unit}
          </span>
        </div>
      </div>

      <div className="relative flex h-5 items-center">
        <div
          aria-hidden="true"
          style={{ background: trackBackground }}
          className="pointer-events-none absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 rounded-full"
        />
        {isBipolar && (
          <span
            aria-hidden="true"
            style={{ left: `${zeroPct}%` }}
            className="pointer-events-none absolute top-1/2 h-2 w-px -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-300 dark:bg-slate-600"
          />
        )}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          onPointerDown={onInteractionStart}
          onPointerUp={onInteractionEnd}
          onDoubleClick={onReset}
          className="editor-range relative z-10 h-5 w-full cursor-pointer appearance-none bg-transparent"
        />
      </div>
    </div>
  )
}
