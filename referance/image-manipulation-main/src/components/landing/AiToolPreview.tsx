'use client'

import type { AiToolItem } from '@/lib/aiToolsCatalog'

export function AiToolPreview({ kind }: { kind: AiToolItem['previewKind'] }) {
  switch (kind) {
    case 'multi-face-swap':
      return (
        <div className="relative h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src="/tools/faceswap.png"
            alt="Multi-Face Swap"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )

    case 'single-face-swap':
      return (
        <div className="relative grid h-full w-full grid-cols-2 overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src="/images/portrait-woman.jpg"
            alt="Original face"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top"
          />
          <img
            src="/images/portrait-man.jpg"
            alt="Swapped face"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top"
          />
          <span className="absolute left-1/2 top-1/2 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[10px] font-bold text-teal-600 shadow">
            &harr;
          </span>
        </div>
      )

    case 'gif-face-swap':
      return (
        <div className="relative h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src="/images/portrait-woman.jpg"
            alt="GIF Face Swap"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top"
          />
          <span className="absolute right-1.5 top-1.5 rounded-md bg-sky-500 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide text-white shadow">
            GIF
          </span>
        </div>
      )

    case 'pencil-sketch':
      return (
        <div className="relative h-full w-full overflow-hidden bg-slate-50 dark:bg-slate-800">
          <img
            src="/tools/sketch.png"
            alt="Image to Pencil Sketch"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )

    case 'cartoon':
      return (
        <div className="relative h-full w-full overflow-hidden bg-emerald-50 dark:bg-slate-800">
          <img
            src="/tools/cartoon.jpg"
            alt="Image to Cartoon"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )

    case 'bg-blur':
      return (
        <div className="relative h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src="/tools/bg-blur.jpg"
            alt="Image Background Blur"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )

    case 'face-blur':
      return (
        <div className="relative h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src="/tools/face-blur.jpg"
            alt="Face Blur"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )

    case 'face-unblur':
      return (
        <div className="relative h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src="/tools/face-unblur.png"
            alt="Face Unblur"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )

    case 'remove-bg':
      return (
        <div className="relative h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src="/tools/remove-bg.png"
            alt="Remove Background"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )

    case 'change-bg':
      return (
        <div className="relative h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src="/tools/change-bg.png"
            alt="Change Background"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )

    case 'bw-to-color':
      return (
        <div className="relative h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src="/tools/back-white.jpg"
            alt="Black and White to Color"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )

    case 'text-remover':
      return (
        <div className="relative h-full w-full overflow-hidden bg-blue-50 dark:bg-slate-800">
          <img
            src="/tools/text-remover.jpg"
            alt="Photo Text Remover"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )
  }
}
