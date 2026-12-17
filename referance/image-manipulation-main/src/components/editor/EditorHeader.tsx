'use client'

import {
  Download,
  Menu,
  Redo2,
  Undo2,
  Upload,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { BrandLogo } from '@/components/BrandLogo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useEditorStore } from '@/store/editorStore'
import type { ExportFormat } from '@/types/editor'

type EditorHeaderProps = {
  exportFormat: ExportFormat
  isExporting: boolean
  mobileMenuOpen: boolean
  onToggleMobileMenu: () => void
  onFormatChange: (format: ExportFormat) => void
  onUploadClick: () => void
  onDownload: () => void
}

export function EditorHeader({
  exportFormat,
  isExporting,
  mobileMenuOpen,
  onToggleMobileMenu,
  onFormatChange,
  onUploadClick,
  onDownload,
}: EditorHeaderProps) {
  const image = useEditorStore((s) => s.image)
  const history = useEditorStore((s) => s.history)
  const future = useEditorStore((s) => s.future)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)

  return (
    <header className="relative z-40 shrink-0 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#14171f]">
      <div className="flex h-12 items-center justify-between gap-1.5 px-2 sm:h-14 sm:px-5">
        {/* Left: Mobile Hamburger + Brand + Desktop Upload */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close tools menu' : 'Open tools menu'}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <Link
            href="/"
            aria-label="PIXORA Home"
            className="flex shrink-0 items-center gap-1.5 text-xs font-extrabold tracking-tight text-slate-900 transition hover:text-teal-600 dark:text-white dark:hover:text-teal-400 min-[380px]:text-sm sm:gap-2"
          >
            <BrandLogo size="sm" className="sm:h-8 sm:w-8" />
            <span>PIXORA</span>
          </Link>

          <span className="hidden h-5 w-px bg-slate-200 dark:bg-slate-800 md:inline-block" />

          <button
            type="button"
            onClick={onUploadClick}
            aria-label={image ? 'Replace image' : 'Upload image'}
            className="hidden h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 min-[440px]:flex sm:px-3"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{image ? 'Replace' : 'Upload'}</span>
          </button>
        </div>

        {/* Center: Desktop Quick Actions (Undo & Redo) */}
        <div className="hidden items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50/90 p-1 dark:border-slate-800 dark:bg-slate-900 md:flex">
          <button
            type="button"
            title="Undo (Ctrl+Z)"
            disabled={!history.length}
            onClick={undo}
            className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-slate-700 transition hover:bg-white hover:shadow-2xs disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Undo</span>
          </button>
          <button
            type="button"
            title="Redo (Ctrl+Y)"
            disabled={!future.length}
            onClick={redo}
            className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-slate-700 transition hover:bg-white hover:shadow-2xs disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Redo2 className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Redo</span>
          </button>
        </div>

        {/* Right: Mobile Upload/Undo/Redo, Theme & Export */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onUploadClick}
            title={image ? 'Replace image' : 'Upload image'}
            aria-label={image ? 'Replace image' : 'Upload image'}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 min-[440px]:hidden"
          >
            <Upload className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50/90 p-0.5 dark:border-slate-800 dark:bg-slate-900 md:hidden">
            <button
              type="button"
              title="Undo"
              aria-label="Undo"
              disabled={!history.length}
              onClick={undo}
              className="flex h-7 w-6 cursor-pointer items-center justify-center rounded-md text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-7"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Redo"
              aria-label="Redo"
              disabled={!future.length}
              onClick={redo}
              className="flex h-7 w-6 cursor-pointer items-center justify-center rounded-md text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-7"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="hidden sm:flex">
            <ThemeToggle />
          </div>

          <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs dark:border-slate-700 dark:bg-slate-800">
            <select
              value={exportFormat}
              onChange={(e) => onFormatChange(e.target.value as ExportFormat)}
              disabled={!image}
              aria-label="Export format"
              className="h-8 cursor-pointer bg-transparent px-1.5 text-[11px] font-semibold text-slate-700 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 sm:px-2.5 sm:text-xs"
            >
              <option value="png" className="dark:bg-slate-800">
                PNG
              </option>
              <option value="jpeg" className="dark:bg-slate-800">
                JPG
              </option>
              <option value="webp" className="dark:bg-slate-800">
                WEBP
              </option>
            </select>
            <button
              type="button"
              disabled={!image || isExporting}
              onClick={onDownload}
              aria-label={isExporting ? 'Exporting' : 'Download'}
              className="flex h-8 cursor-pointer items-center gap-1.5 bg-teal-600 px-2.5 text-xs font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isExporting ? 'Exporting...' : 'Download'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
