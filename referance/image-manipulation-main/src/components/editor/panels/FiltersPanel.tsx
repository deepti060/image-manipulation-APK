'use client'

import { ChevronDown, ChevronUp, FlaskConical, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  generateFilterThumbnails,
  hasPendingAdjustments,
  renderProcessedDataUrl,
} from '@/lib/imageProcessing/adjustments'
import { FILTER_CATEGORIES } from '@/lib/imageProcessing/filters'
import { useEditorStore } from '@/store/editorStore'
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_FILTER,
  DEFAULT_FRAME,
  type FilterCategoryId,
} from '@/types/editor'
import { RangeSlider } from '../ui/RangeSlider'

export function FiltersPanel() {
  const image = useEditorStore((s) => s.image)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const setFilter = useEditorStore((s) => s.setFilter)
  const resetFilter = useEditorStore((s) => s.resetFilter)
  const resetAdjustments = useEditorStore((s) => s.resetAdjustments)
  const resetFrame = useEditorStore((s) => s.resetFrame)
  const commitState = useEditorStore((s) => s.commitState)

  const [thumbState, setThumbState] = useState<{ src: string; map: Record<string, string> }>({
    src: '',
    map: {},
  })
  const [openCategory, setOpenCategory] = useState<FilterCategoryId | null>(null)
  const [applying, setApplying] = useState(false)

  const thumbnails = image && thumbState.src === image.src ? thumbState.map : {}

  // Generate category cover thumbnails once per loaded image
  useEffect(() => {
    if (!image) return
    let cancelled = false
    const coverIds = ['none', ...FILTER_CATEGORIES.map((c) => c.presets[0].id)]
    void generateFilterThumbnails(image.src, 72, coverIds).then((thumbs) => {
      if (!cancelled) setThumbState({ src: image.src, map: thumbs })
    })
    return () => {
      cancelled = true
    }
  }, [image])

  // Lazily generate all effect thumbnails for the opened category
  useEffect(() => {
    if (!image || !openCategory) return
    const category = FILTER_CATEGORIES.find((c) => c.id === openCategory)
    if (!category) return
    const currentMap = thumbState.src === image.src ? thumbState.map : {}
    const missing = category.presets.map((p) => p.id).filter((id) => !currentMap[id])
    if (missing.length === 0) return

    let cancelled = false
    void generateFilterThumbnails(image.src, 76, missing).then((thumbs) => {
      if (!cancelled) {
        setThumbState((prev) => ({
          src: image.src,
          map: prev.src === image.src ? { ...prev.map, ...thumbs } : thumbs,
        }))
      }
    })
    return () => {
      cancelled = true
    }
  }, [image, openCategory, thumbState])

  const handleToggleCategory = (id: FilterCategoryId) => {
    setOpenCategory((prev) => (prev === id ? null : id))
  }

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
      resetFilter()
      resetAdjustments()
      resetFrame()
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Effects
        </h2>
        {filter.preset !== 'none' && (
          <button
            type="button"
            onClick={resetFilter}
            className="flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 transition hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400"
          >
            <RotateCcw className="h-3 w-3" />
            Original
          </button>
        )}
      </div>

      {/* Category Dropdown List (all closed initially, click one to open its effects) */}
      <div className="flex flex-col gap-2">
        {FILTER_CATEGORIES.map((category) => {
          const isOpen = openCategory === category.id
          const hasSelectedInCategory = category.presets.some((p) => p.id === filter.preset)
          const coverThumb = thumbnails[category.presets[0].id]

          return (
            <div
              key={category.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#1f222d]"
            >
              <button
                type="button"
                onClick={() => handleToggleCategory(category.id)}
                className="flex w-full cursor-pointer items-center justify-between p-2 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/70"
              >
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 shrink-0 overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800">
                    {coverThumb ? (
                      <img src={coverThumb} alt="" className="h-full w-full object-cover" />
                    ) : image ? (
                      <div className="h-full w-full animate-pulse bg-slate-200 dark:bg-slate-700" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                        <FlaskConical className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      hasSelectedInCategory
                        ? 'text-teal-600 dark:text-teal-400'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {category.label}
                  </span>
                </div>
                <span className="pr-1 text-slate-400 dark:text-slate-400">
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
                    {category.presets.map((preset) => {
                      const isSelected = filter.preset === preset.id
                      const thumbSrc = thumbnails[preset.id]
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            setFilter({
                              preset: preset.id,
                              intensity: filter.preset === 'none' ? 100 : filter.intensity,
                            })
                          }
                          className={`group flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left transition ${
                            isSelected
                              ? 'border-teal-500 ring-2 ring-teal-500/30'
                              : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-600'
                          }`}
                        >
                          <div className="aspect-square w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                            {thumbSrc ? (
                              <img
                                src={thumbSrc}
                                alt={preset.label}
                                className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                              />
                            ) : image ? (
                              <div className="h-full w-full animate-pulse bg-slate-200 dark:bg-slate-700" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                                <FlaskConical className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <span
                            className={`truncate px-1 py-1 text-center text-[10.5px] font-medium ${
                              isSelected
                                ? 'bg-teal-600 text-white'
                                : 'bg-white text-slate-700 dark:bg-[#171a23] dark:text-slate-300'
                            }`}
                          >
                            {preset.label}
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  {hasSelectedInCategory && (
                    <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                      <RangeSlider
                        id="filter-intensity"
                        label="Intensity"
                        min={0}
                        max={100}
                        value={filter.intensity}
                        defaultValue={100}
                        unit="%"
                        onChange={(val) => setFilter({ intensity: val })}
                        onReset={() => setFilter({ intensity: 100 })}
                      />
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
                          onClick={resetFilter}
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
    </div>
  )
}
