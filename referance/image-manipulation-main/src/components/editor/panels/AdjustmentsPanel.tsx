'use client'

import {
  Brush,
  Check,
  ChevronDown,
  ChevronUp,
  Eraser,
  Film,
  Focus,
  Grid3x3,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Triangle,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  hasPendingAdjustments,
  renderProcessedDataUrl,
} from '@/lib/imageProcessing/adjustments'
import { useEditorStore } from '@/store/editorStore'
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_FILTER,
  DEFAULT_FRAME,
  type ImageAdjustments,
  type MosaicPattern,
} from '@/types/editor'
import { RangeSlider } from '../ui/RangeSlider'

type SliderField = {
  key: Exclude<keyof ImageAdjustments, 'invert' | 'straighten'>
  label: string
  min: number
  max: number
  step?: number
  defaultValue: number
  unit?: string
  trackTint?: 'temperature' | 'tint'
}

const LIGHT_CONTROLS: SliderField[] = [
  { key: 'brightness', label: 'Brightness', min: -100, max: 100, defaultValue: 0 },
  { key: 'contrast', label: 'Contrast', min: -100, max: 100, defaultValue: 0 },
  { key: 'exposure', label: 'Exposure', min: -100, max: 100, defaultValue: 0 },
  { key: 'highlights', label: 'Highlights', min: -100, max: 100, defaultValue: 0 },
  { key: 'shadows', label: 'Shadows', min: -100, max: 100, defaultValue: 0 },
]

const COLOR_CONTROLS: SliderField[] = [
  { key: 'saturation', label: 'Saturation', min: -100, max: 100, defaultValue: 0 },
  {
    key: 'temperature',
    label: 'Temperature',
    min: -100,
    max: 100,
    defaultValue: 0,
    trackTint: 'temperature',
  },
  {
    key: 'tint',
    label: 'Tint',
    min: -100,
    max: 100,
    defaultValue: 0,
    trackTint: 'tint',
  },
]

const DETAIL_CONTROLS: SliderField[] = [
  { key: 'sharpness', label: 'Sharpness', min: 0, max: 100, defaultValue: 0 },
  { key: 'blur', label: 'Blur', min: 0, max: 20, step: 0.5, defaultValue: 0, unit: 'px' },
  { key: 'opacity', label: 'Opacity', min: 10, max: 100, defaultValue: 100, unit: '%' },
]

const STRUCTURE_CONTROLS: SliderField[] = [
  { key: 'detail', label: 'Detail', min: 0, max: 100, defaultValue: 0 },
  { key: 'gradation', label: 'Gradation', min: -100, max: 100, defaultValue: 0 },
]

const VIGNETTE_CONTROLS: SliderField[] = [
  { key: 'vignette', label: 'Intensity', min: 0, max: 100, defaultValue: 0 },
]

const FILM_GRAIN_CONTROLS: SliderField[] = [
  { key: 'grainIntensity', label: 'Intensity', min: 0, max: 100, defaultValue: 0, unit: '%' },
  { key: 'grainRoughness', label: 'Roughness', min: 0, max: 100, defaultValue: 50, unit: '%' },
]

const MOSAIC_PATTERNS: Array<{ id: MosaicPattern; label: string }> = [
  { id: 'square', label: 'Square' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'hexagon', label: 'Hexagon' },
]

function MosaicPatternPreview({ pattern }: { pattern: MosaicPattern }) {
  if (pattern === 'square') {
    const shades = [
      '#cbd5e1', '#94a3b8', '#64748b', '#475569',
      '#64748b', '#e2e8f0', '#334155', '#94a3b8',
      '#475569', '#94a3b8', '#cbd5e1', '#64748b',
      '#334155', '#64748b', '#94a3b8', '#e2e8f0',
    ]
    return (
      <svg viewBox="0 0 40 40" className="h-full w-full">
        {shades.map((fill, idx) => (
          <rect
            key={idx}
            x={(idx % 4) * 10}
            y={Math.floor(idx / 4) * 10}
            width="10.2"
            height="10.2"
            fill={fill}
          />
        ))}
      </svg>
    )
  }

  if (pattern === 'triangle') {
    const shades = ['#94a3b8', '#475569', '#cbd5e1', '#64748b', '#e2e8f0', '#334155']
    const polys: Array<{ pts: string; fill: string }> = []
    for (let r = 0; r < 4; r++) {
      const y0 = r * 10
      const y1 = y0 + 10
      for (let c = 0; c < 8; c++) {
        const x = c * 5
        const up = (r + c) % 2 === 0
        const pts = up
          ? `${x},${y0} ${x - 5},${y1} ${x + 5},${y1}`
          : `${x - 5},${y0} ${x + 5},${y0} ${x},${y1}`
        polys.push({ pts, fill: shades[(r * 5 + c * 3) % shades.length] })
      }
    }
    return (
      <svg viewBox="0 0 40 40" className="h-full w-full">
        {polys.map((p, idx) => (
          <polygon key={idx} points={p.pts} fill={p.fill} />
        ))}
      </svg>
    )
  }

  const hexShades = ['#64748b', '#94a3b8', '#475569', '#cbd5e1', '#334155', '#e2e8f0']
  const hexes: Array<{ cx: number; cy: number; fill: string }> = []
  const rad = 6.5
  const hexW = Math.sqrt(3) * rad
  for (let r = 0; r < 5; r++) {
    const cy = r * (1.5 * rad)
    const offset = r % 2 === 1 ? hexW / 2 : 0
    for (let c = 0; c < 5; c++) {
      hexes.push({
        cx: c * hexW + offset,
        cy,
        fill: hexShades[(r * 4 + c * 3) % hexShades.length],
      })
    }
  }
  return (
    <svg viewBox="0 0 40 40" className="h-full w-full">
      {hexes.map((h, idx) => {
        const pts = Array.from({ length: 6 }, (_, k) => {
          const a = (Math.PI / 180) * (60 * k - 30)
          return `${(h.cx + rad * Math.cos(a)).toFixed(1)},${(h.cy + rad * Math.sin(a)).toFixed(1)}`
        }).join(' ')
        return <polygon key={idx} points={pts} fill={h.fill} />
      })}
    </svg>
  )
}

type SectionCardProps = {
  title: string
  icon: ReactNode
  open: boolean
  onToggle: () => void
  activeCount?: number
  onResetSection?: () => void
  children: ReactNode
}

function SectionCard({
  title,
  icon,
  open,
  onToggle,
  activeCount = 0,
  onResetSection,
  children,
}: SectionCardProps) {
  return (
    <section
      className={`rounded-xl border transition ${
        open
          ? 'border-slate-200/90 bg-slate-50/75 dark:border-slate-800 dark:bg-slate-800/35'
          : 'border-slate-200/70 bg-white hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900/40 dark:hover:border-slate-700'
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <button
          type="button"
          onClick={onToggle}
          className="flex flex-1 cursor-pointer items-center gap-2 text-left text-xs font-semibold text-slate-800 dark:text-slate-100"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
            {icon}
          </span>
          <span className="truncate">{title}</span>
          {activeCount > 0 && (
            <span className="rounded-full bg-teal-100 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-teal-700 dark:bg-teal-500/20 dark:text-teal-300">
              {activeCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-1">
          {activeCount > 0 && onResetSection && (
            <button
              type="button"
              onClick={onResetSection}
              title={`Reset ${title}`}
              aria-label={`Reset ${title}`}
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700/70 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggle}
            aria-label={open ? `Collapse ${title}` : `Expand ${title}`}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700/70 dark:hover:text-slate-200"
          >
            {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="flex flex-col gap-3 border-t border-slate-200/70 px-3 pb-3.5 pt-3 dark:border-slate-800/80">
          {children}
        </div>
      )}
    </section>
  )
}

function countModified(fields: SliderField[], adjustments: ImageAdjustments): number {
  return fields.reduce(
    (acc, field) => (adjustments[field.key] !== field.defaultValue ? acc + 1 : acc),
    0,
  )
}

function resetFields(
  fields: SliderField[],
  setAdjustments: (partial: Partial<ImageAdjustments>) => void,
) {
  const patch: Partial<ImageAdjustments> = {}
  fields.forEach((field) => {
    patch[field.key] = field.defaultValue
  })
  setAdjustments(patch)
}

export function AdjustmentsPanel() {
  const image = useEditorStore((s) => s.image)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const setAdjustments = useEditorStore((s) => s.setAdjustments)
  const resetAdjustments = useEditorStore((s) => s.resetAdjustments)
  const resetFrame = useEditorStore((s) => s.resetFrame)
  const commitState = useEditorStore((s) => s.commitState)

  const isMosaicMode = useEditorStore((s) => s.isMosaicMode)
  const mosaicPattern = useEditorStore((s) => s.mosaicPattern)
  const mosaicIntensity = useEditorStore((s) => s.mosaicIntensity)
  const mosaicBrushMode = useEditorStore((s) => s.mosaicBrushMode)
  const mosaicBrushSize = useEditorStore((s) => s.mosaicBrushSize)
  const mosaicHasStrokes = useEditorStore((s) => s.mosaicHasStrokes)
  const setIsMosaicMode = useEditorStore((s) => s.setIsMosaicMode)
  const setMosaicPattern = useEditorStore((s) => s.setMosaicPattern)
  const setMosaicIntensity = useEditorStore((s) => s.setMosaicIntensity)
  const setMosaicBrushMode = useEditorStore((s) => s.setMosaicBrushMode)
  const setMosaicBrushSize = useEditorStore((s) => s.setMosaicBrushSize)
  const triggerMosaicApply = useEditorStore((s) => s.triggerMosaicApply)
  const triggerMosaicCancel = useEditorStore((s) => s.triggerMosaicCancel)

  const [applying, setApplying] = useState(false)
  const [openSections, setOpenSections] = useState({
    light: true,
    color: true,
    detail: false,
    structure: true,
    vignette: true,
    filmGrain: true,
  })

  const lightCount = countModified(LIGHT_CONTROLS, adjustments)
  const colorCount = countModified(COLOR_CONTROLS, adjustments)
  const detailCount =
    countModified(DETAIL_CONTROLS, adjustments) + (adjustments.invert ? 1 : 0)
  const structureCount = countModified(STRUCTURE_CONTROLS, adjustments)
  const vignetteCount = countModified(VIGNETTE_CONTROLS, adjustments)
  const filmGrainCount = countModified(FILM_GRAIN_CONTROLS, adjustments)
  const totalAdjCount =
    lightCount + colorCount + detailCount + structureCount + vignetteCount + filmGrainCount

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
      resetAdjustments()
      useEditorStore.getState().resetFilter()
      resetFrame()
    } finally {
      setApplying(false)
    }
  }

  const renderSliderGroup = (controls: SliderField[]) =>
    controls.map((ctrl) => (
      <RangeSlider
        key={ctrl.key}
        id={`adj-${ctrl.key}`}
        label={ctrl.label}
        min={ctrl.min}
        max={ctrl.max}
        step={ctrl.step}
        value={adjustments[ctrl.key]}
        defaultValue={ctrl.defaultValue}
        unit={ctrl.unit}
        trackTint={ctrl.trackTint}
        onChange={(val) => setAdjustments({ [ctrl.key]: val })}
        onReset={() => setAdjustments({ [ctrl.key]: ctrl.defaultValue })}
      />
    ))

  return (
    <div className="flex flex-col gap-3.5">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Adjustments
          </h2>
          {totalAdjCount > 0 && (
            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
              {totalAdjCount} active
            </span>
          )}
        </div>

        {totalAdjCount > 0 && (
          <button
            type="button"
            onClick={resetAdjustments}
            className="flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-teal-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-teal-400"
          >
            <RotateCcw className="h-3 w-3" />
            Reset All
          </button>
        )}
      </div>

      {/* Light & Tone */}
      <SectionCard
        title="Light & Tone"
        icon={<Sun className="h-3.5 w-3.5" />}
        open={openSections.light}
        onToggle={() => setOpenSections((s) => ({ ...s, light: !s.light }))}
        activeCount={lightCount}
        onResetSection={() => resetFields(LIGHT_CONTROLS, setAdjustments)}
      >
        {renderSliderGroup(LIGHT_CONTROLS)}
      </SectionCard>

      {/* Color */}
      <SectionCard
        title="Color"
        icon={<Palette className="h-3.5 w-3.5" />}
        open={openSections.color}
        onToggle={() => setOpenSections((s) => ({ ...s, color: !s.color }))}
        activeCount={colorCount}
        onResetSection={() => resetFields(COLOR_CONTROLS, setAdjustments)}
      >
        {renderSliderGroup(COLOR_CONTROLS)}
      </SectionCard>

      {/* Detail & Transparency */}
      <SectionCard
        title="Detail & Transparency"
        icon={<SlidersHorizontal className="h-3.5 w-3.5" />}
        open={openSections.detail}
        onToggle={() => setOpenSections((s) => ({ ...s, detail: !s.detail }))}
        activeCount={detailCount}
        onResetSection={() => {
          resetFields(DETAIL_CONTROLS, setAdjustments)
          setAdjustments({ invert: false })
        }}
      >
        {renderSliderGroup(DETAIL_CONTROLS)}

        <div className="flex items-center justify-between border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
            Invert Colors
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={adjustments.invert}
            onClick={() => setAdjustments({ invert: !adjustments.invert })}
            className={`relative h-5 w-9 cursor-pointer rounded-full transition ${
              adjustments.invert ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                adjustments.invert ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </SectionCard>

      {/* Advanced Edits */}
      <div className="flex items-center gap-2 pt-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Advanced Edits
        </span>
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>

      {/* Structure */}
      <SectionCard
        title="Structure"
        icon={<Triangle className="h-3.5 w-3.5" />}
        open={openSections.structure}
        onToggle={() => setOpenSections((s) => ({ ...s, structure: !s.structure }))}
        activeCount={structureCount}
        onResetSection={() => resetFields(STRUCTURE_CONTROLS, setAdjustments)}
      >
        {renderSliderGroup(STRUCTURE_CONTROLS)}
      </SectionCard>

      {/* Vignette */}
      <SectionCard
        title="Vignette"
        icon={<Focus className="h-3.5 w-3.5" />}
        open={openSections.vignette}
        onToggle={() => setOpenSections((s) => ({ ...s, vignette: !s.vignette }))}
        activeCount={vignetteCount}
        onResetSection={() => resetFields(VIGNETTE_CONTROLS, setAdjustments)}
      >
        {renderSliderGroup(VIGNETTE_CONTROLS)}
      </SectionCard>

      {/* Film Grain */}
      <SectionCard
        title="Film Grain"
        icon={<Film className="h-3.5 w-3.5" />}
        open={openSections.filmGrain}
        onToggle={() => setOpenSections((s) => ({ ...s, filmGrain: !s.filmGrain }))}
        activeCount={filmGrainCount}
        onResetSection={() => resetFields(FILM_GRAIN_CONTROLS, setAdjustments)}
      >
        {renderSliderGroup(FILM_GRAIN_CONTROLS)}
      </SectionCard>

      {/* Mosaic */}
      <SectionCard
        title="Mosaic"
        icon={<Grid3x3 className="h-3.5 w-3.5" />}
        open={isMosaicMode}
        onToggle={() => setIsMosaicMode(!isMosaicMode)}
      >
        <div className="grid grid-cols-3 gap-2">
          {MOSAIC_PATTERNS.map((item) => {
            const active = mosaicPattern === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMosaicPattern(item.id)}
                title={`${item.label} mosaic`}
                className={`group flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-1 transition ${
                  active
                    ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-500/40 dark:bg-teal-500/15'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-slate-600'
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-md">
                  <MosaicPatternPreview pattern={item.id} />
                  {active && (
                    <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-teal-600 text-white shadow-xs">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10px] font-semibold ${
                    active
                      ? 'text-teal-700 dark:text-teal-300'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>

        <RangeSlider
          id="mosaic-intensity"
          label="Intensity"
          min={1}
          max={100}
          value={mosaicIntensity}
          defaultValue={50}
          onChange={setMosaicIntensity}
          onReset={() => setMosaicIntensity(50)}
        />

        <div className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setMosaicBrushMode('add')}
            title="Paint Mosaic"
            aria-label="Paint Mosaic"
            className={`flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-semibold transition ${
              mosaicBrushMode === 'add'
                ? 'bg-teal-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Brush className="h-3.5 w-3.5" />
            <span>Paint</span>
          </button>
          <button
            type="button"
            onClick={() => setMosaicBrushMode('erase')}
            title="Erase Mosaic"
            aria-label="Erase Mosaic"
            className={`flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-semibold transition ${
              mosaicBrushMode === 'erase'
                ? 'bg-teal-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>Erase</span>
          </button>
        </div>

        <RangeSlider
          id="mosaic-brush-size"
          label="Size"
          min={4}
          max={100}
          value={mosaicBrushSize}
          defaultValue={24}
          unit="px"
          onChange={setMosaicBrushSize}
          onReset={() => setMosaicBrushSize(24)}
        />

        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            disabled={!mosaicHasStrokes}
            onClick={triggerMosaicApply}
            className="cursor-pointer rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={triggerMosaicCancel}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
        </div>
      </SectionCard>

      {/* Sticky Bake Changes Bar */}
      {hasPendingAdjustments(adjustments, filter, frame) && (
        <div className="sticky bottom-0 -mx-3.5 -mb-3.5 mt-1 grid grid-cols-2 gap-2 border-t border-slate-200 bg-white/95 px-3.5 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-[#161922]/95 sm:-mx-4 sm:-mb-4 sm:px-4">
          <button
            type="button"
            disabled={applying}
            onClick={handleApply}
            className="cursor-pointer rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:opacity-60"
          >
            {applying ? 'Applying...' : 'Bake Changes'}
          </button>
          <button
            type="button"
            onClick={resetAdjustments}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  )
}
