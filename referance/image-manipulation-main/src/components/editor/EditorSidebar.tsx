'use client'

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crop,
  FlaskConical,
  Frame,
  Home,
  Shapes,
  SlidersHorizontal,
  Type,
  Upload,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useEditorStore } from '@/store/editorStore'
import type { EditorTab } from '@/types/editor'
import { AdjustmentsPanel } from './panels/AdjustmentsPanel'
import { CropPanel } from './panels/CropPanel'
import { FiltersPanel } from './panels/FiltersPanel'
import { FramesPanel } from './panels/FramesPanel'
import { ShapesPanel } from './panels/ShapesPanel'
import { TextPanel } from './panels/TextPanel'

const NAV_TABS: Array<{
  id: EditorTab
  label: string
  description: string
  Icon: typeof Crop
}> = [
  {
    id: 'crop',
    label: 'Crop',
    description: 'Shapes, aspect ratios, rotate & resize',
    Icon: Crop,
  },
  {
    id: 'adjust',
    label: 'Adjust',
    description: 'Light, color, structure, vignette & grain',
    Icon: SlidersHorizontal,
  },
  {
    id: 'filters',
    label: 'Effects',
    description: 'Color presets & artistic photo styles',
    Icon: FlaskConical,
  },
  {
    id: 'frames',
    label: 'Frames',
    description: 'Classic & stylish borders and mats',
    Icon: Frame,
  },
  {
    id: 'text',
    label: 'Text',
    description: 'Typography, shadows & alignment',
    Icon: Type,
  },
  {
    id: 'shapes',
    label: 'Shapes',
    description: 'Customizable vector shapes & strokes',
    Icon: Shapes,
  },
]

type EditorSidebarProps = {
  mobileMenuOpen: boolean
  onOpenMobileMenu: () => void
  onCloseMobileMenu: () => void
  onUploadClick: () => void
}

export function EditorSidebar({
  mobileMenuOpen,
  onOpenMobileMenu,
  onCloseMobileMenu,
  onUploadClick,
}: EditorSidebarProps) {
  const image = useEditorStore((s) => s.image)
  const activeTab = useEditorStore((s) => s.activeTab)
  const setActiveTab = useEditorStore((s) => s.setActiveTab)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileExpanded, setMobileExpanded] = useState(false)
  const [showUploadPrompt, setShowUploadPrompt] = useState(false)

  useEffect(() => {
    if (!showUploadPrompt) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowUploadPrompt(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showUploadPrompt])

  const activeTabMeta = NAV_TABS.find((t) => t.id === activeTab) ?? NAV_TABS[0]
  const ActiveIcon = activeTabMeta.Icon

  const promptOpen = showUploadPrompt && !image

  return (
    <aside className="relative flex w-full shrink-0 flex-col-reverse bg-transparent md:h-auto md:w-auto md:flex-row md:border-r md:border-slate-200 md:bg-white dark:md:border-slate-800 dark:md:bg-[#161922]">
      {/* Navigation Rail: horizontal bottom bar on mobile, vertical left rail on tablet/desktop */}
      <nav
        aria-label="Editor tools"
        className="flex w-full shrink-0 items-center justify-around border-t border-slate-200 bg-white/95 px-1 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-md dark:border-slate-800 dark:bg-[#11131a]/95 md:w-[68px] md:flex-col md:justify-start md:gap-1 md:overflow-y-auto md:border-t-0 md:border-r md:bg-slate-50/95 md:px-1.5 md:py-3 dark:md:bg-[#11131a] lg:w-[74px]"
      >
        {NAV_TABS.map(({ id, label, Icon }) => {
          const isTabActive = activeTab === id && !collapsed
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (!image) {
                  setActiveTab(id)
                  setCollapsed(false)
                  setShowUploadPrompt(true)
                  return
                }
                if (activeTab === id) {
                  setCollapsed((v) => !v)
                } else {
                  setActiveTab(id)
                  if (collapsed) setCollapsed(false)
                }
              }}
              className={`group flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1 transition md:flex-none md:gap-1 md:py-2 ${
                isTabActive
                  ? 'text-teal-600 dark:text-teal-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <span
                className={`flex h-7 w-9 items-center justify-center rounded-lg transition md:h-10 md:w-10 md:rounded-xl ${
                  isTabActive
                    ? 'bg-teal-600 text-white shadow-xs dark:bg-teal-500 dark:text-white'
                    : 'group-hover:bg-slate-200/70 dark:group-hover:bg-slate-800/80'
                }`}
              >
                <Icon className="h-[18px] w-[18px] md:h-5 md:w-5" strokeWidth={1.8} />
              </span>
              <span className="max-w-full truncate px-0.5 text-[10px] font-semibold tracking-tight md:text-[11px]">
                {label}
              </span>
            </button>
          )
        })}
      </nav>

      {/* Mobile Fotor-Style Clean Tools Menu (opens from header hamburger icon) */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-label="Editor tools menu"
          className="fixed inset-x-0 bottom-0 top-12 z-40 overflow-y-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#10141d] md:hidden"
        >
          <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
            All Editing Tools
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {NAV_TABS.map(({ id, label, description, Icon }) => {
              const isSelected = activeTab === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveTab(id)
                    setCollapsed(false)
                    onCloseMobileMenu()
                    if (!image) {
                      setShowUploadPrompt(true)
                    }
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left transition ${
                    isSelected
                      ? 'bg-teal-50/70 dark:bg-teal-500/10'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3 pr-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                        isSelected
                          ? 'bg-teal-600 text-white shadow-xs'
                          : 'bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            isSelected
                              ? 'text-teal-700 dark:text-teal-300'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {label}
                        </span>
                        {isSelected && (
                          <span className="rounded-full bg-teal-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                </button>
              )
            })}
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                onCloseMobileMenu()
                onUploadClick()
              }}
              className="flex w-full cursor-pointer items-center justify-between border-b border-slate-100 px-5 py-3.5 text-left text-sm font-semibold text-slate-800 transition hover:bg-teal-50/50 dark:border-slate-800/80 dark:text-slate-100"
            >
              <span className="flex items-center gap-2.5">
                <Upload className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                <span>{image ? 'Replace Image' : 'Upload Image'}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>

            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 dark:border-slate-800/80 sm:hidden">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Theme Mode
              </span>
              <ThemeToggle />
            </div>

            <Link
              href="/"
              onClick={onCloseMobileMenu}
              className="flex w-full items-center justify-between px-5 py-3.5 text-sm font-semibold text-teal-700 transition hover:bg-teal-50/60 dark:text-teal-300 dark:hover:bg-teal-500/10"
            >
              <span className="flex items-center gap-2.5">
                <Home className="h-4 w-4" />
                <span>Back to PIXORA Home</span>
              </span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* Active Tool Panel Drawer: bottom sheet on mobile when image is loaded, fixed side panel on md+ */}
      {!collapsed && (
        <div
          className={`${
            !image ? 'hidden md:flex' : 'flex'
          } w-full flex-col overflow-hidden rounded-t-2xl border-t border-slate-200/90 bg-white shadow-[0_-8px_28px_rgba(15,23,42,0.08)] dark:border-slate-800 dark:bg-[#161922] dark:shadow-[0_-8px_28px_rgba(0,0,0,0.45)] md:h-auto md:max-h-none md:w-[276px] md:rounded-none md:border-t-0 md:shadow-none dark:md:shadow-none lg:w-[316px]`}
        >
          {/* Mobile Bottom-Sheet Header */}
          {image && (
            <div className="relative flex shrink-0 items-center justify-between border-b border-slate-100 px-3.5 py-2 dark:border-slate-800/90 md:hidden">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                  <ActiveIcon className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {activeTabMeta.label}
                </span>
              </div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 left-1/2 h-1 w-8 -translate-x-1/2 rounded-full bg-slate-200 dark:bg-slate-700"
              />

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onOpenMobileMenu}
                  className="mr-1 cursor-pointer rounded-md bg-teal-50 px-2 py-1 text-[11px] font-semibold text-teal-700 transition hover:bg-teal-100 dark:bg-teal-500/15 dark:text-teal-300"
                >
                  Tools
                </button>
                <button
                  type="button"
                  onClick={() => setMobileExpanded((v) => !v)}
                  title={mobileExpanded ? 'Compact panel' : 'Expand panel'}
                  aria-label={mobileExpanded ? 'Compact panel' : 'Expand panel'}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  {mobileExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronUp className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  title="Hide tool panel"
                  aria-label="Hide tool panel"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <div
            onClick={() => {
              if (!image) setShowUploadPrompt(true)
            }}
            className={`editor-scrollbar overflow-y-auto p-3.5 sm:p-4 md:h-auto md:max-h-none md:flex-1 ${
              mobileExpanded ? 'h-[46dvh] max-h-[420px]' : 'h-[28dvh] max-h-[240px]'
            } ${!image ? 'cursor-pointer' : ''}`}
          >
            <div
              aria-disabled={!image}
              className={!image ? 'pointer-events-none select-none opacity-55' : undefined}
            >
              {activeTab === 'crop' ? (
                <CropPanel />
              ) : activeTab === 'adjust' ? (
                <AdjustmentsPanel />
              ) : activeTab === 'filters' ? (
                <FiltersPanel />
              ) : activeTab === 'frames' ? (
                <FramesPanel />
              ) : activeTab === 'text' ? (
                <TextPanel />
              ) : (
                <ShapesPanel />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Desktop / Tablet Collapse Toggle Handle */}
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        title={collapsed ? 'Expand panel' : 'Collapse panel'}
        aria-label={collapsed ? 'Expand panel' : 'Collapse panel'}
        className="absolute top-1/2 -right-3.5 z-20 hidden h-12 w-3.5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-md border border-l-0 border-slate-200 bg-white text-slate-500 shadow-xs transition hover:text-slate-800 dark:border-slate-700 dark:bg-[#161922] dark:text-slate-400 dark:hover:text-slate-100 md:flex"
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>

      {/* Upload First Popup */}
      {promptOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-first-title"
          onClick={() => setShowUploadPrompt(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xs rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xl dark:border-slate-800 dark:bg-[#161922]"
          >
            <button
              type="button"
              onClick={() => setShowUploadPrompt(false)}
              aria-label="Close"
              className="absolute right-3 top-3 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
              <Upload className="h-5 w-5" />
            </div>

            <h3
              id="upload-first-title"
              className="text-sm font-semibold text-slate-900 dark:text-white"
            >
              Upload an image first
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Open an image to enable Crop, Adjust, Effects, Frames, Text, and Shapes.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowUploadPrompt(false)}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUploadPrompt(false)
                  onUploadClick()
                }}
                className="cursor-pointer rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700"
              >
                Upload Image
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
