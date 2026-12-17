'use client'

import { ArrowRight, Play, Sparkles, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { AiToolItem } from '@/lib/aiToolsCatalog'
import { useEditorStore } from '@/store/editorStore'
import { AiToolPreview } from './AiToolPreview'

type ToolActionModalProps = {
  tool: AiToolItem | null
  demoOpen: boolean
  onClose: () => void
}

export function ToolActionModal({ tool, demoOpen, onClose }: ToolActionModalProps) {
  const router = useRouter()
  const loadImage = useEditorStore((s) => s.loadImage)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!tool && !demoOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [tool, demoOpen, onClose])

  if (!tool && !demoOpen) return null

  const openEditorWithSample = (src: string) => {
    if (busy) return
    setBusy(true)
    const img = new Image()
    img.onload = () => {
      loadImage({ src, width: img.naturalWidth, height: img.naturalHeight }, false)
      setBusy(false)
      onClose()
      router.push('/editor')
    }
    img.onerror = () => setBusy(false)
    img.src = src
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-teal-100 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#141821]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
              {demoOpen ? <Play className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                {demoOpen ? 'Quick 3-Step Editor Walkthrough' : tool?.title}
              </h3>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {demoOpen
                  ? 'See how easy it is to edit photos right in your browser.'
                  : tool?.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {demoOpen ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  {
                    step: '1',
                    title: 'Upload Photo',
                    desc: 'Drag & drop any PNG, JPG, or WEBP image.',
                  },
                  {
                    step: '2',
                    title: 'Apply Tools',
                    desc: 'Use Crop, Structure, Vignette, Film Grain & Effects.',
                  },
                  {
                    step: '3',
                    title: 'Export HD',
                    desc: 'Download instantly in PNG, JPG, or WEBP.',
                  },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="rounded-2xl border border-teal-100 bg-teal-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/70"
                  >
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
                      {s.step}
                    </span>
                    <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                      {s.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {s.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => openEditorWithSample('/images/sample-landscape.jpg')}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60 sm:text-sm"
                >
                  <span>{busy ? 'Opening Studio...' : 'Try with Sample Photo'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    router.push('/editor')
                  }}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:text-sm"
                >
                  Open Blank Editor
                </button>
              </div>
            </div>
          ) : (
            tool && (
              <div className="space-y-5 text-center">
                {/* Preview & Category */}
                <div className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 text-left dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                    <AiToolPreview kind={tool.previewKind} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-block rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-700 dark:bg-teal-500/20 dark:text-teal-300">
                        {tool.categoryLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                        <Sparkles className="h-2.5 w-2.5" />
                        Coming Soon
                      </span>
                    </div>
                    <p className="mt-1.5 truncate text-xs font-bold text-slate-900 dark:text-white">
                      {tool.title}
                    </p>
                  </div>
                </div>

                {/* Coming Soon Message */}
                <div className="rounded-2xl border border-dashed border-teal-200 bg-teal-50/45 px-5 py-6 dark:border-teal-500/25 dark:bg-teal-950/20">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 dark:bg-teal-500/20 dark:text-teal-300">
                    <Sparkles className="h-6 w-6" />
                  </span>
                  <h4 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
                    {tool.title} is Coming Soon!
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[13px]">
                    We&apos;re currently building this AI tool for PIXORA. In the meantime, you can
                    crop, adjust, apply effects, frames, text, and shapes in PIXORA Studio.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
                  >
                    Got It
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      router.push('/editor')
                    }}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700 sm:text-sm"
                  >
                    <span>Open PIXORA Studio</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}
