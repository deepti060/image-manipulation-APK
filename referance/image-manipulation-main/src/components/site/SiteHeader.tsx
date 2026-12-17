'use client'

import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crop,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Scissors,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ThemeToggle } from '@/components/ThemeToggle'
import { AI_TOOLS, EDITOR_TOOL_LINKS, type AiToolItem } from '@/lib/aiToolsCatalog'
import { SITE_NAME, SITE_TAGLINE } from '@/lib/brand'
import { useAuthStore } from '@/store/authStore'
import { SiteLogo } from './SiteLogo'

type SiteHeaderProps = {
  /** Which page the header is rendered on (controls the active tab + "Home" target). */
  page: 'home' | 'dashboard'
  onSelectTool: (tool: AiToolItem) => void
  /** Home page only: smooth-scroll to a section. Elsewhere we navigate to `/#id`. */
  onScrollTo?: (sectionId: string) => void
}

type OpenMenu = 'ai' | 'editor' | 'templates' | 'user' | null
type MobileView = 'root' | 'studio' | 'ai' | 'face' | 'enhance'

const NAV_BASE =
  'relative flex h-full cursor-pointer items-center gap-1.5 whitespace-nowrap px-2 text-xs font-semibold text-slate-700 transition hover:text-brand-600 dark:text-slate-200 dark:hover:text-brand-300 lg:px-3.5 lg:text-sm'
const NAV_ACTIVE = 'text-brand-600 dark:text-brand-300'
const DROPDOWN_PANEL =
  'absolute left-0 top-full z-50 mt-0 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900'
const MOBILE_ROW =
  'flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-800 transition hover:bg-brand-50/70 hover:text-brand-700 dark:text-slate-100 dark:hover:bg-brand-500/10 dark:hover:text-brand-300'

export function SiteHeader({ page, onSelectTool, onScrollTo }: SiteHeaderProps) {
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const signOut = useAuthStore((s) => s.signOut)

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileView, setMobileView] = useState<MobileView>('root')
  const [navigatingToStudio, setNavigatingToStudio] = useState(false)
  const headerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!openMenu) return
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [openMenu])

  const closeMobile = () => {
    setMobileOpen(false)
    setMobileView('root')
  }

  const goToSection = (id: string) => {
    setOpenMenu(null)
    closeMobile()
    if (onScrollTo) onScrollTo(id)
    else router.push(`/#${id}`)
  }

  const goHome = () => {
    setOpenMenu(null)
    closeMobile()
    if (page === 'home' && onScrollTo) onScrollTo('hero')
    else router.push(page === 'home' ? '/' : '/dashboard')
  }

  const toggleMobile = () => {
    setOpenMenu(null)
    setMobileOpen((prev) => {
      if (prev) setMobileView('root')
      return !prev
    })
  }

  const toggleMenu = (menu: Exclude<OpenMenu, null>) =>
    setOpenMenu((current) => (current === menu ? null : menu))

  const userInitial = (user?.name?.trim()[0] || 'D').toUpperCase()
  const showIcons = page === 'dashboard'
  const homeActive = true

  const activeBar = (
    <span
      aria-hidden="true"
      className="absolute inset-x-1.5 bottom-0 h-[3px] rounded-full bg-brand-600 dark:bg-brand-400"
    />
  )

  return (
    <>
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-40 border-b border-brand-100/70 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#10141d]/95"
      >
      <div
        className={`flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:h-[60px] ${
          page === 'home' ? 'mx-auto max-w-[1400px] lg:px-8' : 'lg:px-6'
        }`}
      >
        {/* Left: logo */}
        <div className="flex min-w-0 shrink-0 items-center lg:w-[210px] xl:w-[238px]">
          {page === 'home' ? (
            <button type="button" onClick={goHome} aria-label={`${SITE_NAME} home`}>
              <SiteLogo name={SITE_NAME} tagline={SITE_TAGLINE} />
            </button>
          ) : (
            <Link href="/" aria-label={`${SITE_NAME} home page`}>
              <SiteLogo name={SITE_NAME} tagline={SITE_TAGLINE} />
            </Link>
          )}
        </div>

        {/* Center: nav */}
        <nav className="relative hidden h-full flex-1 items-stretch justify-start md:flex">
          <button
            type="button"
            onClick={goHome}
            className={`${NAV_BASE} ${homeActive ? NAV_ACTIVE : ''}`}
          >
            {showIcons && <Home className="hidden h-[18px] w-[18px] lg:block" />}
            <span>Home</span>
            {homeActive && activeBar}
          </button>

          {/* AI Tools */}
          <div className="relative h-full">
            <button
              type="button"
              onClick={() => toggleMenu('ai')}
              aria-expanded={openMenu === 'ai'}
              className={NAV_BASE}
            >
              {showIcons && <Sparkles className="hidden h-[18px] w-[18px] lg:block" />}
              <span>AI Tools</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {openMenu === 'ai' && (
              <div className={`${DROPDOWN_PANEL} grid w-[min(440px,90vw)] grid-cols-2 gap-1 p-2.5`}>
                {AI_TOOLS.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setOpenMenu(null)
                      onSelectTool(tool)
                    }}
                    className="cursor-pointer rounded-xl px-3 py-2 text-left transition hover:bg-brand-50 dark:hover:bg-brand-500/15"
                  >
                    <span className="block text-xs font-bold text-slate-900 dark:text-white">
                      {tool.title}
                    </span>
                    <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {tool.description}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Photo Studio (studio tools) */}
          <div className="relative h-full">
            <button
              type="button"
              onClick={() => toggleMenu('editor')}
              aria-expanded={openMenu === 'editor'}
              className={NAV_BASE}
            >
              {showIcons && <Wand2 className="hidden h-[18px] w-[18px] lg:block" />}
              <span>Photo Studio</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {openMenu === 'editor' && (
              <div className={`${DROPDOWN_PANEL} w-64 space-y-1`}>
                {EDITOR_TOOL_LINKS.map((item) => (
                  <Link
                    key={item.id}
                    href={`/editor?tab=${item.id}`}
                    onClick={() => setOpenMenu(null)}
                    className="block rounded-xl px-3 py-2 transition hover:bg-brand-50 dark:hover:bg-brand-500/15"
                  >
                    <span className="block text-xs font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                      {item.description}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Templates */}
          <div className="relative h-full">
            <button
              type="button"
              onClick={() => toggleMenu('templates')}
              aria-expanded={openMenu === 'templates'}
              className={NAV_BASE}
            >
              {showIcons && <Crop className="hidden h-[18px] w-[18px] lg:block" />}
              <span>Templates</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {openMenu === 'templates' && (
              <div className={`${DROPDOWN_PANEL} w-56 space-y-0.5`}>
                {[
                  { id: 'ai-tools', label: 'All AI Tools' },
                  { id: 'how-it-works', label: 'How It Works' },
                  { id: 'why-choose-us', label: 'Why Choose Us' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goToSection(item.id)}
                    className="block w-full cursor-pointer rounded-xl px-3 py-2 text-left text-xs font-bold text-slate-900 transition hover:bg-brand-50 dark:text-white dark:hover:bg-brand-500/15"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button type="button" onClick={() => goToSection('cta-banner')} className={NAV_BASE}>
            {showIcons && <Scissors className="hidden h-[18px] w-[18px] lg:block" />}
            <span>Pricing</span>
          </button>
        </nav>

        {/* Right: theme + account + mobile menu */}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5 md:ml-0">
          <ThemeToggle className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-ink shadow-sm transition hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:h-9 sm:w-9" />

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  toggleMenu('user')
                }}
                aria-expanded={openMenu === 'user'}
                aria-label={`${user.name} account menu`}
                className="flex cursor-pointer items-center gap-1 rounded-full border border-brand-100 bg-brand-50/70 py-0.5 pl-0.5 pr-1.5 text-xs font-semibold text-ink transition hover:bg-brand-100/80 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 sm:gap-1.5 sm:py-0.5 sm:pl-0.5 sm:pr-2 lg:pr-2.5 lg:text-sm"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white sm:h-8 sm:w-8">
                  {userInitial}
                </span>
                <span className="hidden max-w-[110px] truncate lg:inline">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500 sm:h-4 sm:w-4" />
              </button>

              {openMenu === 'user' && (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                  </div>
                  {page === 'home' && (
                    <Link
                      href="/dashboard"
                      onClick={() => setOpenMenu(null)}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-brand-600" />
                      <span>Dashboard</span>
                    </Link>
                  )}
                  <Link
                    href="/editor"
                    onClick={() => setOpenMenu(null)}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Crop className="h-3.5 w-3.5 text-brand-600" />
                    <span>Launch {SITE_NAME} Studio</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null)
                      signOut()
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-8 items-center rounded-full bg-brand-600 px-3 text-xs font-bold text-white shadow-sm shadow-brand-700/20 transition hover:bg-brand-700 sm:h-9 sm:px-4 sm:text-xs lg:text-sm"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={toggleMobile}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close tools menu' : 'Open tools menu'}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl text-ink transition hover:bg-brand-50 hover:text-brand-600 dark:text-slate-200 dark:hover:bg-slate-800 sm:h-9 sm:w-9 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      </header>

      {/* Mobile menu panel (rendered outside backdrop-blur header so fixed positioning spans viewport) */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-label="Mobile navigation menu"
          className="fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#10141d] md:hidden"
        >
          {mobileView === 'root' ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {user && page === 'home' && (
                <Link href="/dashboard" onClick={closeMobile} className={MOBILE_ROW}>
                  <span>Dashboard</span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </Link>
              )}
              {page === 'dashboard' && (
                <Link href="/" onClick={closeMobile} className={MOBILE_ROW}>
                  <span>Home Page</span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </Link>
              )}
              <button type="button" onClick={() => setMobileView('studio')} className={MOBILE_ROW}>
                <span>Photo Studio</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
              <button type="button" onClick={() => setMobileView('ai')} className={MOBILE_ROW}>
                <span className="flex items-center gap-2">
                  <span>All AI Tools</span>
                  <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    {AI_TOOLS.length}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
              <button type="button" onClick={() => setMobileView('face')} className={MOBILE_ROW}>
                <span>AI Face &amp; Style</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
              <button type="button" onClick={() => setMobileView('enhance')} className={MOBILE_ROW}>
                <span>Enhance &amp; Background</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
              <button type="button" onClick={() => goToSection('ai-tools')} className={MOBILE_ROW}>
                <span>Templates</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => goToSection('how-it-works')}
                className={MOBILE_ROW}
              >
                <span>How It Works</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => goToSection('cta-banner')}
                className={MOBILE_ROW}
              >
                <span className="flex items-center gap-2">
                  <span>Pricing</span>
                  <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-extrabold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                    FREE
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </button>

              <div className="space-y-2.5 p-4">
                <Link
                  href="/editor"
                  prefetch
                  onClick={() => setNavigatingToStudio(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
                >
                  <span>
                    {navigatingToStudio
                      ? `Opening ${SITE_NAME} Studio...`
                      : `Open ${SITE_NAME} Studio`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      closeMobile()
                      signOut()
                    }}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-sm font-bold text-rose-600 dark:border-rose-500/30 dark:text-rose-400"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out ({user.name})</span>
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="flex w-full items-center justify-center rounded-xl border border-brand-200 px-4 py-3 text-sm font-bold text-brand-700 dark:border-brand-500/30 dark:text-brand-300"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-slate-50/95 px-4 py-3 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
                <button
                  type="button"
                  onClick={() => setMobileView('root')}
                  className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {mobileView === 'studio'
                    ? 'Photo Studio'
                    : mobileView === 'face'
                      ? 'AI Face & Style'
                      : mobileView === 'enhance'
                        ? 'Enhance & Background'
                        : 'All AI Tools'}
                </span>
                <span className="w-10" />
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {mobileView === 'studio'
                  ? EDITOR_TOOL_LINKS.map((item) => (
                      <Link
                        key={item.id}
                        href={`/editor?tab=${item.id}`}
                        prefetch
                        className="flex items-center justify-between px-5 py-3.5 transition hover:bg-brand-50/70 dark:hover:bg-brand-500/10"
                      >
                        <div className="min-w-0 pr-3">
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {item.description}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </Link>
                    ))
                  : AI_TOOLS.filter((tool) => {
                      if (mobileView === 'face') {
                        return tool.category === 'face' || tool.category === 'art'
                      }
                      if (mobileView === 'enhance') {
                        return (
                          tool.category === 'enhance' ||
                          tool.category === 'background' ||
                          tool.category === 'utility'
                        )
                      }
                      return true
                    }).map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => {
                          closeMobile()
                          onSelectTool(tool)
                        }}
                        className="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left transition hover:bg-brand-50/70 dark:hover:bg-brand-500/10"
                      >
                        <div className="min-w-0 pr-3">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {tool.title}
                            </span>
                            {tool.badge && (
                              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                                {tool.badge}
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {tool.description}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}
