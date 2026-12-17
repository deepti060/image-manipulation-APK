'use client'

import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronUp,
  FlipHorizontal2,
  FlipVertical2,
  Lock,
  Monitor,
  RotateCcw,
  RotateCw,
  Smartphone,
  Unlock,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  CROP_ASPECT_PRESETS,
  CROP_SHAPE_OPTIONS,
  getCropShapeSvgPath,
  SOCIAL_CROP_PRESETS,
} from '@/lib/cropShapes'
import { cropImageByShape } from '@/lib/imageProcessing/crop'
import {
  flipImageDataUrl,
  resizeImageDataUrl,
  rotateImageDataUrl,
  straightenImageDataUrl,
} from '@/lib/imageProcessing/transforms'
import { useEditorStore } from '@/store/editorStore'
import type { CropShapeType, CropTargetSize } from '@/types/editor'
import { RangeSlider } from '../ui/RangeSlider'

function CropShapePreviewIcon({ shape }: { shape: CropShapeType }) {
  if (shape === 'freeform') {
    return (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 3v15h15" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 6h15v15" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 2.5" />
      </svg>
    )
  }
  const path = getCropShapeSvgPath(
    shape,
    3,
    shape === 'ellipse' ? 5.5 : 3,
    18,
    shape === 'ellipse' ? 13 : 18,
    22,
  )
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d={path} />
    </svg>
  )
}

function PlatformIcon({ id }: { id: string }) {
  if (id === 'whatsapp-dp') {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L4 20l1-4.3A8.5 8.5 0 1 1 21 11.5Z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 9.5c.3-.6.7-.6 1-.6h.4c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .4-.1.6l-.4.5c.4.8 1.1 1.5 1.9 1.9l.5-.4c.2-.1.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.4c0 .3 0 .7-.6 1-.5.3-1.4.4-2.8-.2-1.4-.6-2.8-2-3.4-3.4-.6-1.4-.5-2.3-.2-2.8Z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      </span>
    )
  }
  if (id.startsWith('instagram')) {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-pink-500/12 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400">
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
        </svg>
      </span>
    )
  }
  if (id === 'youtube-thumb') {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-red-500/12 text-red-600 dark:bg-red-500/15 dark:text-red-400">
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="2.5" y="5" width="19" height="14" rx="4" />
          <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
        </svg>
      </span>
    )
  }
  if (id.startsWith('facebook')) {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-500/12 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="4" />
          <path d="M15.5 8h-2a2 2 0 0 0-2 2v11M9.5 13h5.5" strokeLinecap="round" />
        </svg>
      </span>
    )
  }
  if (id === 'pinterest-post') {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-rose-500/12 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 18.5 11.5 11M9.5 12.5a3 3 0 1 1 4.8 2.2c-1 .7-2.4.1-2.7-1" strokeLinecap="round" />
        </svg>
      </span>
    )
  }
  if (id === 'mobile-wallpaper') {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-500/12 text-slate-600 dark:bg-slate-400/15 dark:text-slate-300">
        <Smartphone className="h-3.5 w-3.5" />
      </span>
    )
  }
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-teal-500/12 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
      <Monitor className="h-3.5 w-3.5" />
    </span>
  )
}

export function CropPanel() {
  const image = useEditorStore((s) => s.image)
  const texts = useEditorStore((s) => s.texts)
  const shapes = useEditorStore((s) => s.shapes)
  const adjustments = useEditorStore((s) => s.adjustments)
  const isCropping = useEditorStore((s) => s.isCropping)
  const cropShape = useEditorStore((s) => s.cropShape)
  const cropAspect = useEditorStore((s) => s.cropAspect)
  const cropCornerRadius = useEditorStore((s) => s.cropCornerRadius)
  const cropRegion = useEditorStore((s) => s.cropRegion)
  const cropTargetSize = useEditorStore((s) => s.cropTargetSize)

  const setAdjustments = useEditorStore((s) => s.setAdjustments)
  const setIsCropping = useEditorStore((s) => s.setIsCropping)
  const setCropShape = useEditorStore((s) => s.setCropShape)
  const setCropAspect = useEditorStore((s) => s.setCropAspect)
  const setCropCornerRadius = useEditorStore((s) => s.setCropCornerRadius)
  const setCropRegion = useEditorStore((s) => s.setCropRegion)
  const setCropTargetSize = useEditorStore((s) => s.setCropTargetSize)
  const commitState = useEditorStore((s) => s.commitState)

  const [resizeWidth, setResizeWidth] = useState<number | ''>('')
  const [resizeHeight, setResizeHeight] = useState<number | ''>('')
  const [lockAspect, setLockAspect] = useState(false)
  const [resizeHint, setResizeHint] = useState<string | null>(null)
  const [showRotateFlip, setShowRotateFlip] = useState(true)
  const [showSocialSizes, setShowSocialSizes] = useState(true)
  const [busy, setBusy] = useState(false)
  const resizeWidthInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (image) {
      setResizeWidth('')
      setResizeHeight('')
      setResizeHint(null)
    }
  }, [image])

  const handleRotateQuick = async (degrees: 90 | -90) => {
    if (!image || busy) return
    setBusy(true)
    try {
      setIsCropping(false)
      const next = await rotateImageDataUrl(image.src, image.width, image.height, degrees)
      commitState({ image: next })
    } finally {
      setBusy(false)
    }
  }

  const handleFlipQuick = async (direction: 'horizontal' | 'vertical') => {
    if (!image || busy) return
    setBusy(true)
    try {
      setIsCropping(false)
      const next = await flipImageDataUrl(image.src, image.width, image.height, direction)
      commitState({ image: next })
    } finally {
      setBusy(false)
    }
  }

  const handleApplyStraighten = async () => {
    if (!image || busy || adjustments.straighten === 0) return
    setBusy(true)
    try {
      setIsCropping(false)
      const next = await straightenImageDataUrl(
        image.src,
        image.width,
        image.height,
        adjustments.straighten,
      )
      commitState({
        image: next,
        adjustments: { ...adjustments, straighten: 0 },
      })
    } finally {
      setBusy(false)
    }
  }

  const straighten = adjustments.straighten
  const straightenPct = ((straighten + 45) / 90) * 100
  const fillLeft = Math.min(50, straightenPct)
  const fillRight = Math.max(50, straightenPct)

  const handleApplyCrop = async () => {
    if (!image || !cropRegion || busy) return
    setBusy(true)
    try {
      const cropped = await cropImageByShape(
        image.src,
        image.width,
        image.height,
        cropRegion,
        cropShape,
        cropCornerRadius,
        cropTargetSize,
      )
      const scaleX = cropped.width / Math.max(1, cropRegion.width)
      const scaleY = cropped.height / Math.max(1, cropRegion.height)
      setIsCropping(false)
      commitState({
        image: cropped,
        texts: texts.map((t) => ({
          ...t,
          x: (t.x - cropRegion.x) * scaleX,
          y: (t.y - cropRegion.y) * scaleY,
          width: t.width * scaleX,
          fontSize: Math.max(8, Math.round(t.fontSize * scaleY)),
        })),
        shapes: shapes.map((sh) => ({
          ...sh,
          x: (sh.x - cropRegion.x) * scaleX,
          y: (sh.y - cropRegion.y) * scaleY,
          width: Math.max(10, sh.width * scaleX),
          height: Math.max(10, sh.height * scaleY),
        })),
      })
    } finally {
      setBusy(false)
    }
  }

  const handleCropDimensionChange = (dim: 'width' | 'height', value: number) => {
    if (!image || !cropRegion) return
    const clamped = Math.max(10, Math.round(value || 10))
    let nextW = dim === 'width' ? clamped : cropRegion.width
    let nextH = dim === 'height' ? clamped : cropRegion.height

    if (cropAspect) {
      if (dim === 'width') nextH = Math.max(10, Math.round(nextW / cropAspect))
      else nextW = Math.max(10, Math.round(nextH * cropAspect))

      if (nextW > image.width || nextH > image.height) {
        const s = Math.min(image.width / nextW, image.height / nextH)
        nextW = Math.min(image.width, Math.max(10, Math.round(nextW * s)))
        nextH = Math.min(image.height, Math.max(10, Math.round(nextW / cropAspect)))
        if (nextH >= image.height) {
          nextH = image.height
          nextW = Math.min(image.width, Math.max(10, Math.round(nextH * cropAspect)))
        }
      }
    } else {
      nextW = Math.min(image.width, nextW)
      nextH = Math.min(image.height, nextH)
    }

    const nextX = Math.min(cropRegion.x, Math.max(0, image.width - nextW))
    const nextY = Math.min(cropRegion.y, Math.max(0, image.height - nextH))
    setCropRegion({ x: nextX, y: nextY, width: nextW, height: nextH })
  }

  const handleSwapCropDimensions = () => {
    if (!image || !cropRegion) return
    if (cropTargetSize) {
      setCropTargetSize({
        ...cropTargetSize,
        width: cropTargetSize.height,
        height: cropTargetSize.width,
      })
      return
    }
    if (cropAspect) {
      setCropAspect(1 / cropAspect)
      return
    }
    const nextW = Math.min(image.width, Math.max(10, cropRegion.height))
    const nextH = Math.min(image.height, Math.max(10, cropRegion.width))
    const nextX = Math.max(0, Math.round((image.width - nextW) / 2))
    const nextY = Math.max(0, Math.round((image.height - nextH) / 2))
    setCropRegion({ x: nextX, y: nextY, width: nextW, height: nextH })
  }

  const handleSelectSocialPreset = (preset: CropTargetSize) => {
    setCropTargetSize(preset)
  }

  const handleResizeWidthInput = (raw: string) => {
    setResizeHint(null)
    if (raw === '') {
      setResizeWidth('')
      return
    }
    const parsed = Number(raw)
    if (Number.isNaN(parsed)) return
    const nextW = Math.min(8000, Math.max(0, Math.round(parsed)))
    setResizeWidth(nextW)
    if (lockAspect && nextW > 0 && image && image.width > 0) {
      setResizeHeight(Math.max(1, Math.round((nextW / image.width) * image.height)))
    }
  }

  const handleResizeHeightInput = (raw: string) => {
    setResizeHint(null)
    if (raw === '') {
      setResizeHeight('')
      return
    }
    const parsed = Number(raw)
    if (Number.isNaN(parsed)) return
    const nextH = Math.min(8000, Math.max(0, Math.round(parsed)))
    setResizeHeight(nextH)
    if (lockAspect && nextH > 0 && image && image.height > 0) {
      setResizeWidth(Math.max(1, Math.round((nextH / image.height) * image.width)))
    }
  }

  const handleApplyResize = async () => {
    if (!image) return
    const hasW = typeof resizeWidth === 'number' && resizeWidth >= 1
    const hasH = typeof resizeHeight === 'number' && resizeHeight >= 1
    if (!hasW && !hasH) {
      setResizeHint('Enter a width or height, or pick a preset above.')
      resizeWidthInputRef.current?.focus()
      return
    }

    let targetW = hasW ? Math.min(8000, Math.max(1, Math.round(resizeWidth))) : image.width
    let targetH = hasH ? Math.min(8000, Math.max(1, Math.round(resizeHeight))) : image.height
    if (lockAspect) {
      if (hasW && !hasH && image.width > 0) {
        targetH = Math.max(1, Math.round((targetW / image.width) * image.height))
      } else if (hasH && !hasW && image.height > 0) {
        targetW = Math.max(1, Math.round((targetH / image.height) * image.width))
      }
    }

    if (targetW === image.width && targetH === image.height) {
      setResizeHint('Dimensions match current size. Enter a different size.')
      resizeWidthInputRef.current?.focus()
      return
    }
    setResizeHint(null)
    setIsCropping(false)
    setBusy(true)
    try {
      const resized = await resizeImageDataUrl(image.src, targetW, targetH)
      const scaleX = targetW / image.width
      const scaleY = targetH / image.height
      setResizeWidth('')
      setResizeHeight('')
      commitState({
        image: resized,
        texts: texts.map((t) => ({
          ...t,
          x: t.x * scaleX,
          y: t.y * scaleY,
          width: t.width * scaleX,
          fontSize: Math.max(8, Math.round(t.fontSize * scaleY)),
        })),
        shapes: shapes.map((s) => ({
          ...s,
          x: s.x * scaleX,
          y: s.y * scaleY,
          width: Math.max(10, s.width * scaleX),
          height: Math.max(10, s.height * scaleY),
        })),
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Rotate & Flip */}
      <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
        <button
          type="button"
          onClick={() => setShowRotateFlip((v) => !v)}
          className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-100"
        >
          <span className="flex items-center gap-2">
            <RotateCw className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            <span>Rotate &amp; Flip</span>
          </span>
          {showRotateFlip ? (
            <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          )}
        </button>

        {showRotateFlip && (
          <div className="flex flex-col gap-3.5">
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRotateQuick(90)}
                title="Rotate Right 90°"
                aria-label="Rotate Right 90 degrees"
                className="flex h-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRotateQuick(-90)}
                title="Rotate Left 90°"
                aria-label="Rotate Left 90 degrees"
                className="flex h-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleFlipQuick('vertical')}
                title="Flip Vertical"
                aria-label="Flip Vertical"
                className="flex h-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <FlipVertical2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleFlipQuick('horizontal')}
                title="Flip Horizontal"
                aria-label="Flip Horizontal"
                className="flex h-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Straighten Scale */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="crop-straighten"
                  className="font-medium text-slate-700 dark:text-slate-200"
                >
                  Straighten
                </label>
                <div className="flex items-center gap-1.5">
                  {straighten !== 0 && (
                    <button
                      type="button"
                      onClick={() => setAdjustments({ straighten: 0 })}
                      title="Reset Straighten"
                      aria-label="Reset Straighten"
                      className="flex h-4 w-4 cursor-pointer items-center justify-center rounded text-slate-400 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  )}
                  <span
                    onDoubleClick={() => setAdjustments({ straighten: 0 })}
                    title="Double-click to reset"
                    className={`min-w-[32px] text-right text-[11px] tabular-nums ${
                      straighten !== 0
                        ? 'font-semibold text-teal-600 dark:text-teal-400'
                        : 'font-medium text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {straighten > 0 ? `+${straighten}` : straighten}°
                  </span>
                </div>
              </div>

              {/* Tick scale labels (-45, -20, 0, 20, 45) */}
              <div className="relative h-4 select-none text-[10px] font-medium tabular-nums text-slate-400 dark:text-slate-500">
                {[
                  { label: '-45', pct: 0, align: 'left-0 translate-x-0' },
                  { label: '-20', pct: 27.78, align: '-translate-x-1/2' },
                  { label: '0', pct: 50, align: '-translate-x-1/2' },
                  { label: '20', pct: 72.22, align: '-translate-x-1/2' },
                  { label: '45', pct: 100, align: '-translate-x-full' },
                ].map((tick) => (
                  <span
                    key={tick.label}
                    style={{ left: `${tick.pct}%` }}
                    className={`absolute top-0 ${tick.align} ${
                      tick.label === '0' && straighten === 0
                        ? 'font-semibold text-slate-600 dark:text-slate-300'
                        : ''
                    }`}
                  >
                    {tick.label}
                  </span>
                ))}
              </div>

              {/* Tick marks + centered thin range slider */}
              <div className="relative flex flex-col">
                <div className="relative mb-0.5 h-1.5 w-full">
                  {[0, 27.78, 50, 72.22, 100].map((pct) => (
                    <span
                      key={pct}
                      style={{ left: `${pct}%` }}
                      className={`absolute bottom-0 w-px -translate-x-1/2 bg-slate-300 dark:bg-slate-600 ${
                        pct === 50 ? 'h-1.5' : 'h-1'
                      }`}
                    />
                  ))}
                </div>

                <div className="relative flex h-5 items-center">
                  <div
                    aria-hidden="true"
                    style={{
                      background: `linear-gradient(to right, var(--slider-track, #cbd5e1) 0%, var(--slider-track, #cbd5e1) ${fillLeft}%, var(--accent-slider, #0d9488) ${fillLeft}%, var(--accent-slider, #0d9488) ${fillRight}%, var(--slider-track, #cbd5e1) ${fillRight}%, var(--slider-track, #cbd5e1) 100%)`,
                    }}
                    className="pointer-events-none absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 rounded-full"
                  />
                  <input
                    id="crop-straighten"
                    type="range"
                    min={-45}
                    max={45}
                    step={1}
                    value={straighten}
                    onChange={(e) => setAdjustments({ straighten: Number(e.target.value) })}
                    onDoubleClick={() => setAdjustments({ straighten: 0 })}
                    className="editor-range relative z-10 h-5 w-full cursor-pointer appearance-none bg-transparent"
                  />
                </div>
              </div>

              {straighten !== 0 && (
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleApplyStraighten}
                    className="flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
                  >
                    <Check className="h-3 w-3" />
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustments({ straighten: 0 })}
                    className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <X className="h-3 w-3" />
                    Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Crop Shapes */}
      <section className="flex flex-col gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Crop Shape
          </h2>
          {isCropping && cropRegion && (
            <span className="tabular-nums text-[11px] font-semibold text-teal-600 dark:text-teal-400">
              {`${cropRegion.width} × ${cropRegion.height}`}
            </span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {CROP_SHAPE_OPTIONS.map((opt) => {
            const active = isCropping && cropShape === opt.id && !cropTargetSize
            const selected = cropShape === opt.id && !cropTargetSize
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setCropShape(opt.id)
                  if (!isCropping) setIsCropping(true)
                }}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border px-1.5 py-2.5 text-[11px] font-medium transition ${
                  active
                    ? 'border-teal-500 bg-teal-50 text-teal-700 dark:border-teal-500 dark:bg-teal-500/15 dark:text-teal-300'
                    : selected
                      ? 'border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <CropShapePreviewIcon shape={opt.id} />
                <span className="truncate">{opt.label}</span>
              </button>
            )
          })}
        </div>

        {cropShape === 'rounded-rectangle' && (
          <div className="mt-1 rounded-lg border border-slate-200 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-slate-800/50">
            <RangeSlider
              id="crop-corner-radius"
              label="Corner Radius"
              min={2}
              max={48}
              value={cropCornerRadius}
              defaultValue={16}
              unit="%"
              onChange={setCropCornerRadius}
              onReset={() => setCropCornerRadius(16)}
            />
          </div>
        )}

        {/* Aspect Ratio Presets */}
        <div className="flex flex-col gap-1.5 pt-1">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Aspect Ratio
          </span>
          <div className="grid grid-cols-5 gap-1">
            {CROP_ASPECT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setCropAspect(preset.ratio)
                  if (!isCropping) setIsCropping(true)
                }}
                className={`cursor-pointer rounded-md border py-1.5 text-[11px] font-semibold transition ${
                  !cropTargetSize && cropAspect === preset.ratio
                    ? 'border-teal-500 bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Platform / Social Media Crop Sizes */}
        <div className="flex flex-col gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowSocialSizes((v) => !v)}
            className="flex cursor-pointer items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <span>Social & Platform Sizes</span>
            {showSocialSizes ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          {showSocialSizes && (
            <div className="flex max-h-52 flex-col gap-1.5 overflow-y-auto pr-0.5">
              {SOCIAL_CROP_PRESETS.map((preset) => {
                const isSelected = cropTargetSize?.id === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectSocialPreset(preset)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                      isSelected
                        ? 'border-teal-500 bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <PlatformIcon id={preset.id} />
                      <span className="truncate text-xs font-medium">{preset.label}</span>
                    </span>
                    <span className="shrink-0 whitespace-nowrap tabular-nums text-[11px] font-medium text-slate-400 dark:text-slate-400">
                      {preset.width} × {preset.height}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Live Crop Dimensions & Actions */}
        {isCropping && cropRegion && (
          <div className="flex items-end gap-1.5 pt-1">
            <div className="flex flex-1 flex-col gap-1">
              <label htmlFor="crop-w" className="text-[11px] text-slate-500 dark:text-slate-400">
                Crop W
              </label>
              <input
                id="crop-w"
                type="number"
                min={10}
                max={image?.width ?? 8000}
                value={cropRegion.width}
                onChange={(e) => handleCropDimensionChange('width', Number(e.target.value))}
                className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <button
              type="button"
              onClick={handleSwapCropDimensions}
              title="Swap crop width and height"
              aria-label="Swap crop width and height"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>

            <div className="flex flex-1 flex-col gap-1">
              <label htmlFor="crop-h" className="text-[11px] text-slate-500 dark:text-slate-400">
                Crop H
              </label>
              <input
                id="crop-h"
                type="number"
                min={10}
                max={image?.height ?? 8000}
                value={cropRegion.height}
                onChange={(e) => handleCropDimensionChange('height', Number(e.target.value))}
                className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
        )}

        {!isCropping ? (
          <button
            type="button"
            onClick={() => setIsCropping(true)}
            className="mt-1 w-full cursor-pointer rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700"
          >
            Start Crop
          </button>
        ) : (
          <div className="mt-1 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handleApplyCrop}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              {cropTargetSize ? `Apply (${cropTargetSize.width}×${cropTargetSize.height})` : 'Apply'}
            </button>
            <button
              type="button"
              onClick={() => setIsCropping(false)}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          </div>
        )}
      </section>

      {/* Resize */}
      <section className="flex flex-col gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Resize
          </h2>
          <span className="tabular-nums text-[11px] font-medium text-slate-400">
            {image ? `${image.width} × ${image.height}` : '— × —'}
          </span>
        </div>

        <div className="flex items-end gap-2">
          <div className="flex flex-1 flex-col gap-1">
            <label htmlFor="resize-w" className="text-[11px] text-slate-500 dark:text-slate-400">
              Width
            </label>
            <input
              ref={resizeWidthInputRef}
              id="resize-w"
              type="number"
              min={1}
              max={8000}
              placeholder={image ? String(image.width) : '1080'}
              value={resizeWidth}
              onChange={(e) => handleResizeWidthInput(e.target.value)}
              className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setLockAspect((v) => !v)}
            title={lockAspect ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
            aria-label="Toggle aspect ratio lock"
            className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition ${
              lockAspect
                ? 'border-teal-500 bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300'
                : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {lockAspect ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
          </button>

          <div className="flex flex-1 flex-col gap-1">
            <label htmlFor="resize-h" className="text-[11px] text-slate-500 dark:text-slate-400">
              Height
            </label>
            <input
              id="resize-h"
              type="number"
              min={1}
              max={8000}
              placeholder={image ? String(image.height) : '1080'}
              value={resizeHeight}
              onChange={(e) => handleResizeHeightInput(e.target.value)}
              className="h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {[
            {
              label: '50%',
              w: Math.round((image?.width ?? 1080) * 0.5),
              h: Math.round((image?.height ?? 1080) * 0.5),
            },
            {
              label: '75%',
              w: Math.round((image?.width ?? 1080) * 0.75),
              h: Math.round((image?.height ?? 1080) * 0.75),
            },
            {
              label: '1080px',
              w: 1080,
              h:
                image && image.width > 0
                  ? Math.max(1, Math.round((1080 / image.width) * image.height))
                  : 1080,
            },
            {
              label: '1920px',
              w: 1920,
              h:
                image && image.width > 0
                  ? Math.max(1, Math.round((1920 / image.width) * image.height))
                  : 1920,
            },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setResizeWidth(preset.w)
                setResizeHeight(preset.h)
                setResizeHint(null)
              }}
              className="cursor-pointer rounded-md border border-slate-200 bg-white py-1.5 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {resizeHint && (
          <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
            {resizeHint}
          </p>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleApplyResize}
          className="w-full cursor-pointer rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? 'Resizing...' : 'Apply Resize'}
        </button>
      </section>
    </div>
  )
}
