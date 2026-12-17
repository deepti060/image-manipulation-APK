'use client'

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crop,
  Crown,
  Eraser,
  FileText,
  FlaskConical,
  Frame,
  Home,
  ImagePlus,
  Layers,
  LayoutGrid,
  Palette,
  ScanFace,
  Scissors,
  Search,
  Shapes,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Type,
  Wand2,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { AI_TOOLS, EDITOR_TOOL_LINKS, type AiToolItem } from '@/lib/aiToolsCatalog'
import type { EditorTab } from '@/types/editor'

type LandingSidebarProps = {
  mobileOpen: boolean
  collapsed: boolean
  onCloseMobile: () => void
  onToggleCollapse: () => void
  onSelectAiTool: (tool: AiToolItem) => void
  onScrollToSection: (sectionId: string) => void
}

function getAiToolIcon(id: string) {
  switch (id) {
    case 'multi-face-swap':
    case 'single-face-swap':
    case 'gif-face-swap':
      return ScanFace
    case 'image-to-pencil-sketch':
      return Palette
    case 'image-to-cartoon':
      return Smile
    case 'image-background-blur':
    case 'face-blur':
    case 'face-unblur':
      return Sparkles
    case 'remove-background':
      return Scissors
    case 'change-background':
      return ImagePlus
    case 'bw-to-color':
      return Wand2
    case 'photo-text-remover':
      return Eraser
    default:
      return FileText
  }
}

function getEditorTabIcon(tab: EditorTab) {
  switch (tab) {
    case 'crop':
      return Crop
    case 'adjust':
      return SlidersHorizontal
    case 'filters':
      return FlaskConical
    case 'frames':
      return Frame
    case 'text':
      return Type
    case 'shapes':
      return Shapes
  }
}

export function LandingSidebar({
  mobileOpen,
  collapsed,
  onCloseMobile,
  onToggleCollapse,
  onSelectAiTool,
  onScrollToSection,
}: LandingSidebarProps) {
  const [query, setQuery] = useState('')
  const [openGroups, setOpenGroups] = useState({
    aiFace: true,
    aiEnhance: true,
    editor: true,
  })

  const normalizedQuery = query.trim().toLowerCase()
  const filteredAiTools = normalizedQuery
    ? AI_TOOLS.filter(
        (t) =>
          t.title.toLowerCase().includes(normalizedQuery) ||
          t.description.toLowerCase().includes(normalizedQuery),
      )
    : AI_TOOLS

  const faceAndArtTools = filteredAiTools.filter(
    (t) => t.category === 'face' || t.category === 'art',
  )
  const enhanceAndUtilityTools = filteredAiTools.filter(
    (t) => t.category === 'enhance' || t.category === 'background' || t.category === 'utility',
  )
  const filteredEditorTools = normalizedQuery
    ? EDITOR_TOOL_LINKS.filter(
        (t) =>
          t.title.toLowerCase().includes(normalizedQuery) ||
          t.description.toLowerCase().includes(normalizedQuery),
      )
    : EDITOR_TOOL_LINKS

  const sidebarContent = (isDrawer: boolean) => (
    <div className="flex h-full flex-col bg-white dark:bg-[#12161f]">
      {/* Drawer mobile header */}
      {isDrawer && (
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
              <Crop className="h-4 w-4" />
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              All Editing Tools
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close tools menu"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search bar (when expanded) */}
      {(!collapsed || isDrawer) && (
        <div className="p-3 pb-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search all tools..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100"
            />
          </div>
        </div>
      )}

      {/* Scrollable Tools List */}
      <div className="editor-scrollbar flex-1 space-y-4 overflow-y-auto px-2.5 py-2">
        {/* Primary Links */}
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => {
              onScrollToSection('hero')
              onCloseMobile()
            }}
            title="Home"
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-teal-700 bg-teal-50/90 dark:bg-teal-500/15 dark:text-teal-300 ${
              collapsed && !isDrawer ? 'justify-center' : ''
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            {(!collapsed || isDrawer) && <span>Home</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              onScrollToSection('ai-tools')
              onCloseMobile()
            }}
            title="All AI Tools"
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white ${
              collapsed && !isDrawer ? 'justify-center' : ''
            }`}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" />
            {(!collapsed || isDrawer) && <span>All 12 AI Tools</span>}
          </button>

          <Link
            href="/editor"
            prefetch
            title="PIXORA Studio"
            className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white ${
              collapsed && !isDrawer ? 'justify-center' : ''
            }`}
          >
            <Layers className="h-4 w-4 shrink-0" />
            {(!collapsed || isDrawer) && <span>PIXORA Studio</span>}
          </Link>
        </div>

        {/* Collapsed icon-only quick tool rail on desktop */}
        {collapsed && !isDrawer ? (
          <div className="space-y-1 border-t border-slate-100 pt-2 dark:border-slate-800">
            {AI_TOOLS.map((tool) => {
              const Icon = getAiToolIcon(tool.id)
              return (
                <button
                  key={tool.id}
                  type="button"
                  title={tool.title}
                  onClick={() => onSelectAiTool(tool)}
                  className="flex h-9 w-full cursor-pointer items-center justify-center rounded-xl text-slate-500 transition hover:bg-teal-50 hover:text-teal-600 dark:text-slate-400 dark:hover:bg-teal-500/15 dark:hover:text-teal-300"
                >
                  <Icon className="h-4 w-4" />
                </button>
              )
            })}
          </div>
        ) : (
          <>
            {/* Group 1: AI Face & Style Tools */}
            {faceAndArtTools.length > 0 && (
              <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setOpenGroups((s) => ({ ...s, aiFace: !s.aiFace }))}
                  className="flex w-full cursor-pointer items-center justify-between px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                >
                  <span>AI Face &amp; Style</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      openGroups.aiFace ? '' : '-rotate-90'
                    }`}
                  />
                </button>
                {openGroups.aiFace && (
                  <div className="space-y-0.5">
                    {faceAndArtTools.map((tool) => {
                      const Icon = getAiToolIcon(tool.id)
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => {
                            onSelectAiTool(tool)
                            onCloseMobile()
                          }}
                          className="group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-teal-50/80 hover:text-teal-700 dark:text-slate-300 dark:hover:bg-teal-500/15 dark:hover:text-teal-300"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-teal-100 group-hover:text-teal-700 dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-teal-500/20 dark:group-hover:text-teal-300">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="truncate">{tool.title}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Group 2: Enhancement, Background & Utility */}
            {enhanceAndUtilityTools.length > 0 && (
              <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setOpenGroups((s) => ({ ...s, aiEnhance: !s.aiEnhance }))}
                  className="flex w-full cursor-pointer items-center justify-between px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                >
                  <span>Enhance &amp; Utility</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      openGroups.aiEnhance ? '' : '-rotate-90'
                    }`}
                  />
                </button>
                {openGroups.aiEnhance && (
                  <div className="space-y-0.5">
                    {enhanceAndUtilityTools.map((tool) => {
                      const Icon = getAiToolIcon(tool.id)
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => {
                            onSelectAiTool(tool)
                            onCloseMobile()
                          }}
                          className="group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-teal-50/80 hover:text-teal-700 dark:text-slate-300 dark:hover:bg-teal-500/15 dark:hover:text-teal-300"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-teal-100 group-hover:text-teal-700 dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-teal-500/20 dark:group-hover:text-teal-300">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="truncate">{tool.title}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Group 3: Core Studio Editor Tools */}
            {filteredEditorTools.length > 0 && (
              <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setOpenGroups((s) => ({ ...s, editor: !s.editor }))}
                  className="flex w-full cursor-pointer items-center justify-between px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                >
                  <span>Editor Studio</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      openGroups.editor ? '' : '-rotate-90'
                    }`}
                  />
                </button>
                {openGroups.editor && (
                  <div className="space-y-0.5">
                    {filteredEditorTools.map((item) => {
                      const Icon = getEditorTabIcon(item.id)
                      return (
                        <Link
                          key={item.id}
                          href={`/editor?tab=${item.id}`}
                          prefetch
                          className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-teal-50/80 hover:text-teal-700 dark:text-slate-300 dark:hover:bg-teal-500/15 dark:hover:text-teal-300"
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-teal-100 group-hover:text-teal-700 dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-teal-500/20 dark:group-hover:text-teal-300">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="truncate">{item.title}</span>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom Pro / Free Banner */}
      {(!collapsed || isDrawer) && (
        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          <div className="rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50 to-emerald-50/70 p-3.5 text-center dark:border-teal-500/20 dark:bg-teal-950/30">
            <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300">
              <Crown className="h-4 w-4" />
            </span>
            <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
              All Tools Unlocked
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Unlimited AI edits &amp; HD downloads
            </p>
            <Link
              href="/editor"
              prefetch
              className="mt-2.5 inline-flex w-full items-center justify-center rounded-xl bg-teal-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-teal-700"
            >
              Open Full Editor &rarr;
            </Link>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <>
      {/* Desktop / Laptop Sticky Sidebar */}
      <aside
        className={`relative hidden shrink-0 border-r border-slate-200/80 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-[#12161f] lg:block ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        <div className="sticky top-16 h-[calc(100dvh-4rem)]">
          {sidebarContent(false)}
          {/* Collapse / Expand button */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="absolute top-8 -right-3 z-30 hidden h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-teal-50 hover:text-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 lg:flex"
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
