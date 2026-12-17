'use client'

import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import {
  hasPendingAdjustments,
  renderProcessedDataUrl,
} from '@/lib/imageProcessing/adjustments'
import {
  FRAME_CATEGORIES,
  type FrameGroupSection,
  type FrameOption,
} from '@/lib/imageProcessing/frames'
import { useEditorStore } from '@/store/editorStore'
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_FILTER,
  DEFAULT_FRAME,
  type FrameCategoryId,
} from '@/types/editor'
import { ColorPickerGrid } from '../ui/ColorPickerGrid'
import { RangeSlider } from '../ui/RangeSlider'

const FRAME_COLORS = [
  '#ffffff',
  '#f1f5f9',
  '#0f172a',
  '#3b82f6',
  '#10b981',
  '#eab308',
  '#ec4899',
  '#f43f5e',
  '#f97316',
  '#6366f1',
  '#b47d49',
  '#5c3a21',
]

const POLAROID_PALETTE = [
  '#ffffff',
  '#d1d5db',
  '#0f172a',
  '#3b82f6',
  '#22c55e',
  '#eab308',
]

const SHADOW_PALETTE = [
  '#ffffff',
  '#d1d5db',
  '#000000',
  '#2563eb',
  '#22c55e',
  '#facc15',
]

function ShadowColorRow({
  label,
  value,
  onChange,
  dimmed = false,
}: {
  label: string
  value: string
  onChange: (color: string) => void
  dimmed?: boolean
}) {
  const isPreset = SHADOW_PALETTE.some((c) => c.toLowerCase() === value.toLowerCase())

  return (
    <div className={`flex flex-col gap-1.5 transition-opacity ${dimmed ? 'opacity-50' : ''}`}>
      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
        {label}
      </span>
      <div className="grid grid-cols-7 gap-1.5">
        <label
          title={`Custom ${label}`}
          aria-label={`Custom ${label}`}
          className={`relative flex h-7 w-full cursor-pointer items-center justify-center overflow-hidden rounded-md border border-slate-300 transition hover:scale-105 dark:border-zinc-600 ${
            !isPreset ? 'ring-2 ring-teal-500 ring-offset-1 dark:ring-offset-zinc-900' : ''
          }`}
          style={{
            background:
              'conic-gradient(from 0deg, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ec4899, #ef4444)',
          }}
        >
          <span className="pointer-events-none text-sm font-bold leading-none text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
            +
          </span>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
        {SHADOW_PALETTE.map((color) => (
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

function FrameThumbIcon({ option, size = 'md' }: { option: FrameOption; size?: 'sm' | 'md' }) {
  const cls = size === 'sm' ? 'h-8 w-8' : 'h-12 w-12'
  if (option.svgPath) {
    return (
      <img
        src={option.svgPath}
        alt={option.label}
        className={`${cls} rounded border border-slate-200 object-cover dark:border-slate-700`}
      />
    )
  }
  const base = option.defaultColor ?? '#e2e8f0'
  const accent = option.accentColor ?? '#64748b'
  const kind = option.previewKind

  return (
    <svg className={cls} viewBox="0 0 40 40" fill="none">
      {/* Outer frame area */}
      <rect x="2" y="2" width="36" height="36" rx="2" fill={base} stroke="rgba(148,163,184,0.45)" strokeWidth="1" />

      {kind === 'dashed' && (
        <rect x="4.5" y="4.5" width="31" height="31" stroke={accent} strokeWidth="1.5" strokeDasharray="3 2" />
      )}
      {kind === 'double' && (
        <>
          <rect x="4" y="4" width="32" height="32" stroke={accent} strokeWidth="1" />
          <rect x="6.5" y="6.5" width="27" height="27" stroke={accent} strokeWidth="1" />
        </>
      )}
      {kind === 'corners' && (
        <path
          d="M5 13V5h8M27 5h8v8M35 27v8h-8M13 35H5v-8"
          stroke={base === '#ffffff' ? '#64748b' : accent}
          strokeWidth="2.2"
          strokeLinecap="square"
        />
      )}
      {kind === 'ornate' && (
        <>
          <rect x="4.5" y="4.5" width="31" height="31" stroke={accent} strokeWidth="1" />
          <rect x="3" y="3" width="6" height="6" stroke={accent} strokeWidth="1.2" />
          <rect x="31" y="3" width="6" height="6" stroke={accent} strokeWidth="1.2" />
          <rect x="3" y="31" width="6" height="6" stroke={accent} strokeWidth="1.2" />
          <rect x="31" y="31" width="6" height="6" stroke={accent} strokeWidth="1.2" />
        </>
      )}
      {kind === 'film' && (
        <>
          <rect x="2" y="2" width="36" height="36" rx="2" fill="#18181b" />
          <path d="M5 5h3M11 5h3M17 5h3M23 5h3M29 5h3M5 35h3M11 35h3M17 35h3M23 35h3M29 35h3" stroke={base} strokeWidth="2.2" />
        </>
      )}
      {kind === 'wood' && (
        <>
          <line x1="2" y1="2" x2="9" y2="9" stroke={accent} strokeWidth="1" opacity="0.6" />
          <line x1="38" y1="2" x2="31" y2="9" stroke={accent} strokeWidth="1" opacity="0.6" />
          <line x1="2" y1="38" x2="9" y2="31" stroke={accent} strokeWidth="1" opacity="0.6" />
          <line x1="38" y1="38" x2="31" y2="31" stroke={accent} strokeWidth="1" opacity="0.6" />
        </>
      )}
      {kind === 'dots' && (
        <>
          <circle cx="6" cy="6" r="1.5" fill={accent} />
          <circle cx="14" cy="5.5" r="1.5" fill={accent} />
          <circle cx="22" cy="5.5" r="1.5" fill={accent} />
          <circle cx="30" cy="6" r="1.5" fill={accent} />
          <circle cx="6" cy="34" r="1.5" fill={accent} />
          <circle cx="14" cy="34.5" r="1.5" fill={accent} />
          <circle cx="22" cy="34.5" r="1.5" fill={accent} />
          <circle cx="30" cy="34" r="1.5" fill={accent} />
          <circle cx="5.5" cy="14" r="1.5" fill={accent} />
          <circle cx="5.5" cy="24" r="1.5" fill={accent} />
          <circle cx="34.5" cy="14" r="1.5" fill={accent} />
          <circle cx="34.5" cy="24" r="1.5" fill={accent} />
        </>
      )}
      {kind === 'hearts' && (
        <>
          <circle cx="6" cy="6" r="1.8" fill={accent} />
          <circle cx="34" cy="6" r="1.8" fill={accent} />
          <circle cx="6" cy="34" r="1.8" fill={accent} />
          <circle cx="34" cy="34" r="1.8" fill={accent} />
          <circle cx="20" cy="5.5" r="1.8" fill={accent} />
          <circle cx="20" cy="34.5" r="1.8" fill={accent} />
        </>
      )}
      {kind === 'scallop' && (
        <rect
          x="6.5"
          y="6.5"
          width="27"
          height="27"
          rx="5"
          stroke={accent}
          strokeWidth="2"
          strokeDasharray="2.5 2"
        />
      )}
      {kind === 'checker' && (
        <>
          <rect x="2" y="2" width="6" height="6" fill={accent} />
          <rect x="14" y="2" width="6" height="6" fill={accent} />
          <rect x="26" y="2" width="6" height="6" fill={accent} />
          <rect x="8" y="32" width="6" height="6" fill={accent} />
          <rect x="20" y="32" width="6" height="6" fill={accent} />
          <rect x="32" y="32" width="6" height="6" fill={accent} />
        </>
      )}
      {kind === 'stripe' && (
        <>
          <line x1="2" y1="10" x2="10" y2="2" stroke={accent} strokeWidth="3" />
          <line x1="2" y1="22" x2="22" y2="2" stroke={accent} strokeWidth="3" />
          <line x1="18" y1="38" x2="38" y2="18" stroke={accent} strokeWidth="3" />
          <line x1="30" y1="38" x2="38" y2="30" stroke={accent} strokeWidth="3" />
        </>
      )}
      {kind === 'gradient' && (
        <rect x="3" y="3" width="34" height="34" rx="2" stroke={accent} strokeWidth="2.5" />
      )}
      {kind === 'bevel' && (
        <rect x="5" y="5" width="30" height="30" stroke={accent} strokeWidth="1.5" />
      )}

      {/* Inner photo cutout */}
      {kind === 'shadow' ? (
        <>
          <rect x="2" y="2" width="36" height="36" rx="2" fill="#e2e8f0" />
          <path d="M2 2h36L32 8H8v24L2 38V2Z" fill="#ffffff" />
          <rect x="11" y="11" width="23" height="23" rx="1" fill="rgba(15, 23, 42, 0.35)" />
          <rect x="8" y="8" width="23" height="23" rx="1" fill="#64748b" />
        </>
      ) : kind === 'polaroid' ? (
        <rect x="7" y="6" width="26" height="21" rx="1" fill="#334155" />
      ) : kind === 'oval' ? (
        <ellipse cx="20" cy="20" rx="11" ry="12.5" fill="#334155" />
      ) : kind === 'rounded' ? (
        <rect x="8" y="8" width="24" height="24" rx="5" fill="#334155" />
      ) : (
        <rect x="8" y="8" width="24" height="24" rx="1" fill="#334155" />
      )}
    </svg>
  )
}

const INITIAL_FRAME_LIMIT = 9

export function FramesPanel() {
  const image = useEditorStore((s) => s.image)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const setFrame = useEditorStore((s) => s.setFrame)
  const resetFrame = useEditorStore((s) => s.resetFrame)
  const resetAdjustments = useEditorStore((s) => s.resetAdjustments)
  const resetFilter = useEditorStore((s) => s.resetFilter)
  const commitState = useEditorStore((s) => s.commitState)

  const [openCategory, setOpenCategory] = useState<FrameCategoryId | null>(null)
  const [expandedCategories, setExpandedCategories] = useState<
    Partial<Record<FrameCategoryId, boolean>>
  >({})
  const [applying, setApplying] = useState(false)

  const isActive = frame.style !== 'none'

  const handleApply = async () => {
    if (!image || !hasPendingAdjustments(adjustments, filter, frame) || applying) return
    setApplying(true)
    try {
      const nextSrc = await renderProcessedDataUrl(
        image.src,
        image.width,
        image.height,
        adjustments,
        filter,
        frame,
      )
      commitState({
        image: { src: nextSrc, width: image.width, height: image.height },
        adjustments: { ...DEFAULT_ADJUSTMENTS },
        filter: { ...DEFAULT_FILTER },
        frame: { ...DEFAULT_FRAME },
      })
      resetFrame()
      resetAdjustments()
      resetFilter()
    } finally {
      setApplying(false)
    }
  }

  const sections: FrameGroupSection[] = ['Classic', 'Stylish']

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Frames
        </h2>
        {isActive && (
          <button
            type="button"
            onClick={resetFrame}
            className="flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 transition hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
          >
            <RotateCcw className="h-3 w-3" />
            Remove
          </button>
        )}
      </div>

      {/* Grouped Accordion Sections: Classic & Stylish */}
      {sections.map((section) => {
        const categories = FRAME_CATEGORIES.filter((c) => c.section === section)
        return (
          <div key={section} className="flex flex-col gap-2">
            <span className="text-center text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              {section}
            </span>

            {categories.map((category) => {
              const isOpen = openCategory === category.id
              const activeOption = category.options.find((o) => o.id === frame.style)
              const hasActiveInCat = Boolean(activeOption)
              const coverOption = category.options[0]
              const isPolaroidCategory = category.id === 'polaroid'
              const isShadowInteractive = frame.style === 'shadow'
              const hasMore = category.options.length > INITIAL_FRAME_LIMIT
              const isExpanded = Boolean(expandedCategories[category.id])
              const visibleOptions =
                hasMore && !isExpanded
                  ? category.options.slice(0, INITIAL_FRAME_LIMIT)
                  : category.options

              return (
                <div
                  key={category.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1f222d]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      const nextOpen = isOpen ? null : category.id
                      setOpenCategory(nextOpen)
                      if (nextOpen === 'polaroid' && !frame.style.startsWith('polaroid')) {
                        setFrame({
                          style: 'polaroid',
                          color: DEFAULT_FRAME.color,
                          innerColor: DEFAULT_FRAME.innerColor,
                          outerSize: DEFAULT_FRAME.outerSize,
                          innerSize: DEFAULT_FRAME.innerSize,
                          polaroidRadius: DEFAULT_FRAME.polaroidRadius,
                          captionSize: DEFAULT_FRAME.captionSize,
                        })
                      } else if (nextOpen === 'shadow' && !frame.style.startsWith('shadow')) {
                        setFrame({
                          style: 'shadow',
                          color: DEFAULT_FRAME.color,
                          shadowBorderSize: DEFAULT_FRAME.shadowBorderSize,
                          shadowIntensity: DEFAULT_FRAME.shadowIntensity,
                          shadowAngle: DEFAULT_FRAME.shadowAngle,
                          shadowDistance: DEFAULT_FRAME.shadowDistance,
                          shadowColor: DEFAULT_FRAME.shadowColor,
                          transparentBorder: DEFAULT_FRAME.transparentBorder,
                        })
                      }
                    }}
                    className="flex w-full cursor-pointer items-center justify-between p-2 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/70"
                  >
                    <div className="flex items-center gap-2.5">
                      <FrameThumbIcon option={coverOption} size="sm" />
                      <span
                        className={`text-xs font-semibold ${
                          hasActiveInCat
                            ? 'text-teal-600 dark:text-teal-400'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {category.label}
                      </span>
                    </div>
                    <span className="pr-1 text-slate-400">
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="flex flex-col gap-3 border-t border-slate-100 p-2.5 dark:border-slate-800">
                      <div className="grid grid-cols-3 gap-1.5">
                        {visibleOptions.map((opt) => {
                          const selected = frame.style === opt.id
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setFrame({
                                  style: opt.id,
                                  color: opt.defaultColor ?? frame.color,
                                  ...(isPolaroidCategory
                                    ? {
                                        innerColor: opt.accentColor ?? DEFAULT_FRAME.innerColor,
                                        captionSize:
                                          opt.id === 'polaroid-wide' ? 90 : DEFAULT_FRAME.captionSize,
                                      }
                                    : {}),
                                  ...(opt.id === 'shadow'
                                    ? {
                                        shadowBorderSize: DEFAULT_FRAME.shadowBorderSize,
                                        shadowIntensity: DEFAULT_FRAME.shadowIntensity,
                                        shadowAngle: DEFAULT_FRAME.shadowAngle,
                                        shadowDistance: DEFAULT_FRAME.shadowDistance,
                                        shadowColor: DEFAULT_FRAME.shadowColor,
                                        transparentBorder: DEFAULT_FRAME.transparentBorder,
                                      }
                                    : {}),
                                })
                              }
                              className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border p-2 transition ${
                                selected
                                  ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-500/40 dark:bg-teal-500/15'
                                  : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 dark:border-slate-800 dark:bg-[#171a23] dark:hover:border-slate-600'
                              }`}
                            >
                              <FrameThumbIcon option={opt} size="md" />
                              <span className="w-full truncate text-center text-[10.5px] font-medium text-slate-700 dark:text-slate-300">
                                {opt.label}
                              </span>
                            </button>
                          )
                        })}
                      </div>

                      {hasMore && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCategories((prev) => ({
                              ...prev,
                              [category.id]: !isExpanded,
                            }))
                          }
                          className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-teal-500/50 hover:text-teal-600 dark:border-slate-800 dark:bg-[#171a23] dark:text-slate-300 dark:hover:border-teal-500/50 dark:hover:text-teal-400"
                        >
                          {isExpanded ? (
                            <>
                              <span>Show Less</span>
                              <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              <span>
                                Show More ({category.options.length - INITIAL_FRAME_LIMIT})
                              </span>
                              <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      )}

                      {hasActiveInCat && (
                        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                          {isShadowInteractive ? (
                            <>
                              <RangeSlider
                                id="shadow-border-size"
                                label="Border Size"
                                min={0}
                                max={100}
                                value={frame.shadowBorderSize}
                                defaultValue={DEFAULT_FRAME.shadowBorderSize}
                                onChange={(shadowBorderSize) => setFrame({ shadowBorderSize })}
                                onReset={() =>
                                  setFrame({ shadowBorderSize: DEFAULT_FRAME.shadowBorderSize })
                                }
                              />

                              <RangeSlider
                                id="shadow-intensity"
                                label="Intensity"
                                min={0}
                                max={100}
                                unit="%"
                                value={frame.shadowIntensity}
                                defaultValue={DEFAULT_FRAME.shadowIntensity}
                                onChange={(shadowIntensity) => setFrame({ shadowIntensity })}
                                onReset={() =>
                                  setFrame({ shadowIntensity: DEFAULT_FRAME.shadowIntensity })
                                }
                              />

                              <RangeSlider
                                id="shadow-angle"
                                label="Angle"
                                min={0}
                                max={360}
                                unit="°"
                                value={frame.shadowAngle}
                                defaultValue={DEFAULT_FRAME.shadowAngle}
                                onChange={(shadowAngle) => setFrame({ shadowAngle })}
                                onReset={() =>
                                  setFrame({ shadowAngle: DEFAULT_FRAME.shadowAngle })
                                }
                              />

                              <RangeSlider
                                id="shadow-distance"
                                label="Distance"
                                min={0}
                                max={30}
                                value={frame.shadowDistance}
                                defaultValue={DEFAULT_FRAME.shadowDistance}
                                onChange={(shadowDistance) => setFrame({ shadowDistance })}
                                onReset={() =>
                                  setFrame({ shadowDistance: DEFAULT_FRAME.shadowDistance })
                                }
                              />

                              <ShadowColorRow
                                label="Shadow Color"
                                value={frame.shadowColor}
                                onChange={(shadowColor) => setFrame({ shadowColor })}
                              />

                              <ShadowColorRow
                                label="Background Color"
                                value={frame.color}
                                dimmed={frame.transparentBorder}
                                onChange={(color) =>
                                  setFrame({ color, transparentBorder: false })
                                }
                              />

                              <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-xs font-medium text-slate-600 select-none dark:text-slate-300">
                                <input
                                  type="checkbox"
                                  checked={frame.transparentBorder}
                                  onChange={(e) =>
                                    setFrame({ transparentBorder: e.target.checked })
                                  }
                                  className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 accent-teal-600 dark:border-slate-600"
                                />
                                <span>Transparent Border</span>
                              </label>
                            </>
                          ) : isPolaroidCategory ? (
                            <>
                              <RangeSlider
                                id="polaroid-outer-size"
                                label="Outer Size"
                                min={0}
                                max={100}
                                value={frame.outerSize}
                                defaultValue={DEFAULT_FRAME.outerSize}
                                onChange={(outerSize) => setFrame({ outerSize })}
                                onReset={() => setFrame({ outerSize: DEFAULT_FRAME.outerSize })}
                              />

                              <RangeSlider
                                id="polaroid-inner-size"
                                label="Inner Size"
                                min={0}
                                max={100}
                                value={frame.innerSize}
                                defaultValue={DEFAULT_FRAME.innerSize}
                                onChange={(innerSize) => setFrame({ innerSize })}
                                onReset={() => setFrame({ innerSize: DEFAULT_FRAME.innerSize })}
                              />

                              <RangeSlider
                                id="polaroid-corner-radius"
                                label="Corner Radius"
                                min={0}
                                max={100}
                                value={frame.polaroidRadius}
                                defaultValue={DEFAULT_FRAME.polaroidRadius}
                                onChange={(polaroidRadius) => setFrame({ polaroidRadius })}
                                onReset={() =>
                                  setFrame({ polaroidRadius: DEFAULT_FRAME.polaroidRadius })
                                }
                              />

                              <RangeSlider
                                id="polaroid-caption-size"
                                label="Caption Size"
                                min={0}
                                max={240}
                                value={frame.captionSize}
                                defaultValue={DEFAULT_FRAME.captionSize}
                                onChange={(captionSize) => setFrame({ captionSize })}
                                onReset={() =>
                                  setFrame({ captionSize: DEFAULT_FRAME.captionSize })
                                }
                              />

                              <ColorPickerGrid
                                label="Outer Color"
                                value={frame.color}
                                palette={POLAROID_PALETTE}
                                onChange={(color) => setFrame({ color })}
                              />

                              <ColorPickerGrid
                                label="Inner Color"
                                value={frame.innerColor}
                                palette={POLAROID_PALETTE}
                                onChange={(innerColor) => setFrame({ innerColor })}
                              />
                            </>
                          ) : (
                            <>
                              <ColorPickerGrid
                                label="Frame Color"
                                value={frame.color}
                                palette={FRAME_COLORS}
                                onChange={(color) => setFrame({ color })}
                              />

                              <RangeSlider
                                id="frame-thickness"
                                label="Border Size"
                                min={1}
                                max={25}
                                value={frame.thickness}
                                defaultValue={DEFAULT_FRAME.thickness}
                                unit="%"
                                onChange={(thickness) => setFrame({ thickness })}
                                onReset={() => setFrame({ thickness: DEFAULT_FRAME.thickness })}
                              />

                              {(frame.style === 'rounded-mat' ||
                                frame.style === 'shadow-rounded') && (
                                <RangeSlider
                                  id="frame-corner-radius"
                                  label="Inner Radius"
                                  min={0}
                                  max={36}
                                  value={frame.cornerRadius}
                                  defaultValue={DEFAULT_FRAME.cornerRadius}
                                  unit="%"
                                  onChange={(cornerRadius) => setFrame({ cornerRadius })}
                                  onReset={() =>
                                    setFrame({ cornerRadius: DEFAULT_FRAME.cornerRadius })
                                  }
                                />
                              )}
                            </>
                          )}

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={applying}
                              onClick={handleApply}
                              className="cursor-pointer rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:opacity-60"
                            >
                              {applying ? 'Applying...' : 'Apply'}
                            </button>
                            <button
                              type="button"
                              onClick={resetFrame}
                              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
