'use client'

import { Heart, Layers, ShieldCheck, Zap } from 'lucide-react'
import type { EditorTab } from '@/types/editor'

function CloudUploadIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 13v8" />
      <path d="m8.5 16.5 3.5-3.5 3.5 3.5" />
      <path d="M20.4 16.9A4.5 4.5 0 0 0 18 9h-1.26A7 7 0 1 0 4.6 15.1" />
    </svg>
  )
}

const TAB_HEADINGS: Record<EditorTab, string> = {
  crop: 'Crop Image',
  adjust: 'Adjust Image',
  filters: 'Apply Effects',
  frames: 'Add Frames',
  text: 'Add Text',
  shapes: 'Add Shapes',
}

const SAMPLE_IMAGES: Array<{ src: string; label: string }> = [
  { src: '/images/sample-landscape.jpg', label: 'Mountain lake' },
  { src: '/images/portrait-woman.jpg', label: 'Woman portrait' },
  { src: '/images/sample-cat.jpg', label: 'Tabby cat' },
  { src: '/images/portrait-man.jpg', label: 'Man portrait' },
  { src: '/images/sample-flower.jpg', label: 'Pink daisy' },
]

const FEATURE_ITEMS = [
  {
    title: 'Fast & Easy',
    subtitle: 'Edit in seconds',
    Icon: Zap,
  },
  {
    title: 'High Quality',
    subtitle: 'No quality loss',
    Icon: ShieldCheck,
  },
  {
    title: 'Multiple Formats',
    subtitle: 'JPG, PNG, WebP',
    Icon: Layers,
  },
  {
    title: '100% Free',
    subtitle: 'No registration required',
    Icon: Heart,
  },
]

type EmptyUploadStageProps = {
  activeTab: EditorTab
  isDraggingFile: boolean
  loadingSampleSrc: string | null
  onUploadClick: () => void
  onSelectSample: (src: string) => void
}

export function EmptyUploadStage({
  activeTab,
  isDraggingFile,
  loadingSampleSrc,
  onUploadClick,
  onSelectSample,
}: EmptyUploadStageProps) {
  const heading = TAB_HEADINGS[activeTab]

  return (
    <div
      className={`flex min-h-full w-full flex-col items-center justify-center px-3 py-2.5 transition sm:px-6 sm:py-3.5 md:px-8 md:py-4 ${
        isDraggingFile ? 'bg-teal-50/75 dark:bg-teal-950/30' : ''
      }`}
    >
      <div className="w-full max-w-3xl md:max-w-[760px] lg:max-w-[820px]">
        {/* Main Dropzone Card */}
        <div
          role="button"
          tabIndex={0}
          onClick={onUploadClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onUploadClick()
            }
          }}
          className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-4 text-center transition sm:rounded-3xl sm:px-8 sm:py-6 md:px-10 md:py-7 ${
            isDraggingFile
              ? 'border-teal-500 bg-teal-50/80 shadow-md shadow-teal-500/10 dark:border-teal-400 dark:bg-teal-950/40'
              : 'border-slate-200/95 bg-white shadow-xs hover:border-teal-400/80 hover:shadow-sm dark:border-slate-800 dark:bg-[#131722] dark:hover:border-teal-500/50'
          }`}
        >
          {/* Illustrated Photo + Cloud Upload Graphic */}
          <div className="mb-2 sm:mb-2.5">
            <svg
              viewBox="0 0 260 132"
              fill="none"
              aria-hidden="true"
              className="h-20 w-36 transition-transform duration-200 group-hover:-translate-y-0.5 sm:h-24 sm:w-44"
            >
              {/* Soft Mint Cloud Backdrop */}
              <path
                d="M54 102h152a18 18 0 0 0 3.5-35.7 28 28 0 0 0-52.2-14.3 33 33 0 0 0-62.6 9.8A20 20 0 0 0 54 102Z"
                className="fill-teal-50 dark:fill-teal-500/10"
              />

              {/* Decorative Mint Splash Droplets */}
              <path
                d="M40 60c-5-4-9-4-11-2 2 2 5 5 11 2ZM47 47c-2-5-5-8-8-8 1 3 4 7 8 8Z"
                fill="#5eead4"
              />
              <path
                d="M220 56c5-4 9-4 11-2-2 2-5 5-11 2ZM211 43c3-5 6-7 9-7-2 3-5 6-9 7Z"
                fill="#5eead4"
              />

              {/* Tilted Photo Frame Card */}
              <g transform="translate(78 16) rotate(-6)">
                <rect
                  x="0"
                  y="0"
                  width="96"
                  height="72"
                  rx="10"
                  fill="#ffffff"
                  stroke="#cbd5e1"
                  strokeWidth="2"
                />
                <rect x="8" y="8" width="80" height="56" rx="6" fill="#ccfbf1" />
                <circle cx="65" cy="23" r="7" fill="#facc15" />
                <path
                  d="M12 59l23-24a2.8 2.8 0 0 1 4 .05l13 13.8 9.5-8.6a2.8 2.8 0 0 1 3.8.05L84 57.5V60a3 3 0 0 1-3 3H15a3 3 0 0 1-3-4Z"
                  fill="#0d9488"
                />
              </g>

              {/* Overlapping Teal Cloud Upload Badge */}
              <g>
                <circle
                  cx="164"
                  cy="86"
                  r="24"
                  fill="#0d9488"
                  stroke="#ffffff"
                  strokeWidth="4"
                  className="dark:stroke-[#131722]"
                />
                <path
                  d="M172 90.5h-16a4.8 4.8 0 0 1-.8-9.5 6.9 6.9 0 0 1 13.4-1.8 5.3 5.3 0 0 1 3.4 11.3Z"
                  fill="#ffffff"
                />
                <path
                  d="M164 83.5v7.5m0-7.5-2.8 2.8m2.8-2.8 2.8 2.8"
                  stroke="#0d9488"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </svg>
          </div>

          <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl lg:text-[28px]">
            {heading}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Drag and drop an image here, or click to upload
          </p>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onUploadClick()
            }}
            className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-teal-600/20 transition hover:from-teal-600 hover:to-teal-700 active:scale-[0.98] sm:mt-4 sm:px-7 sm:py-2.5 sm:text-sm"
          >
            <CloudUploadIcon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
            <span>Upload Image</span>
          </button>

          <div className="mt-2.5 flex w-full max-w-[200px] items-center gap-3 text-[11px] font-medium text-slate-400 dark:text-slate-500 sm:mt-3.5 md:max-w-[260px] lg:text-xs">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span>or</span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>

          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 sm:text-xs">
            Supports: JPG, PNG, WEBP (Max 10MB)
          </p>
        </div>

        {/* Sample Images Strip */}
        <div className="mt-2.5 flex flex-col items-center justify-between gap-2 rounded-2xl border border-teal-100/80 bg-[#eafaf7] px-3.5 py-2.5 dark:border-teal-500/20 dark:bg-teal-950/25 sm:mt-3 sm:flex-row sm:justify-start sm:gap-5 sm:px-5 sm:py-2.5 lg:gap-7 lg:px-6 lg:py-3">
          <span className="shrink-0 text-xs font-bold text-slate-800 dark:text-slate-200 sm:text-[13px] lg:text-sm">
            Try with sample images:
          </span>

          <div className="grid w-full max-w-sm grid-cols-5 gap-1.5 sm:flex sm:w-auto sm:max-w-none sm:items-center sm:gap-2.5 lg:gap-3">
            {SAMPLE_IMAGES.map((sample) => {
              const isLoading = loadingSampleSrc === sample.src
              return (
                <button
                  key={sample.src}
                  type="button"
                  disabled={Boolean(loadingSampleSrc)}
                  onClick={() => onSelectSample(sample.src)}
                  title={`Open ${sample.label}`}
                  aria-label={`Try sample image: ${sample.label}`}
                  className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-lg bg-white shadow-2xs ring-2 ring-transparent transition hover:-translate-y-0.5 hover:ring-teal-500 hover:shadow-md disabled:cursor-wait disabled:opacity-70 dark:bg-slate-800 sm:h-11 sm:w-16 sm:rounded-xl lg:h-12 lg:w-[74px]"
                >
                  <img
                    src={sample.src}
                    alt={sample.label}
                    className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                  />
                  {isLoading && (
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-900/45 text-white">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* 4-Feature Trust Row */}
        <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2 px-1 sm:mt-3.5 sm:gap-3 md:flex md:items-center md:justify-between md:gap-4 md:px-0">
          {FEATURE_ITEMS.map(({ title, subtitle, Icon }) => (
            <div key={title} className="flex items-center gap-2 md:gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eafaf7] text-teal-600 dark:bg-teal-500/15 dark:text-teal-400 lg:h-9 lg:w-9">
                <Icon className="h-4 w-4" strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-800 dark:text-white lg:text-[13px]">
                  {title}
                </p>
                <p className="truncate text-[10px] text-slate-500 dark:text-slate-400 sm:text-[11px]">
                  {subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
