'use client'

import {
  ArrowRight,
  Check,
  CircleHelp,
  Cloud,
  Crop as CropIcon,
  Crown,
  FolderOpen,
  Frame,
  Home,
  Image as ImageIcon,
  Infinity as InfinityIcon,
  Layers,
  LayoutGrid,
  Maximize2,
  Palette,
  PenLine,
  Play,
  Rocket,
  ScanFace,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Type,
  Wand2,
  WandSparkles,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { AiToolPreview } from '@/components/landing/AiToolPreview'
import { ToolActionModal } from '@/components/landing/ToolActionModal'
import { SiteHeader } from '@/components/site/SiteHeader'
import { AI_TOOLS, type AiToolItem } from '@/lib/aiToolsCatalog'
import { SITE_NAME } from '@/lib/brand'
import type { EditorTab } from '@/types/editor'

const toolById = (id: string) => AI_TOOLS.find((tool) => tool.id === id)

const pickTools = (ids: string[]): AiToolItem[] =>
  ids.map(toolById).filter((tool): tool is AiToolItem => Boolean(tool))

const FACE_TOOLS = pickTools([
  'multi-face-swap',
  'single-face-swap',
  'gif-face-swap',
  'image-to-pencil-sketch',
  'image-to-cartoon',
])

const ENHANCE_TOOLS = pickTools([
  'image-background-blur',
  'face-blur',
  'face-unblur',
  'remove-background',
  'change-background',
])

const EDITING_TOOLS: Array<{
  label: string
  tab: EditorTab
  Icon: LucideIcon
  color: string
}> = [
  { label: 'Crop', tab: 'crop', Icon: CropIcon, color: 'text-brand-600' },
  { label: 'Resize', tab: 'crop', Icon: Maximize2, color: 'text-brand-600' },
  { label: 'Adjust', tab: 'adjust', Icon: SlidersHorizontal, color: 'text-brand-600' },
  { label: 'Effects', tab: 'filters', Icon: Sparkles, color: 'text-violet-500' },
  { label: 'Frames', tab: 'frames', Icon: Frame, color: 'text-blue-500' },
]

const SIDEBAR_LINKS: Array<{
  label: string
  Icon: LucideIcon
  href?: string
  active?: boolean
}> = [
  { label: 'Home', Icon: Home, href: '/dashboard', active: true },
  { label: 'All Tools', Icon: LayoutGrid, href: '/#ai-tools' },
  { label: 'Editor', Icon: PenLine, href: '/editor' },
  { label: 'Templates', Icon: Layers, href: '/#ai-tools' },
  { label: 'My Projects', Icon: FolderOpen },
  { label: 'Settings', Icon: Settings },
  { label: 'Help', Icon: CircleHelp },
]

const TRUST_ITEMS: Array<{ label: string; Icon: LucideIcon }> = [
  { label: 'Lightning Fast', Icon: Zap },
  { label: 'Secure & Private', Icon: ShieldCheck },
  { label: 'No Installation', Icon: Cloud },
  { label: 'Unlimited Usage', Icon: InfinityIcon },
]

function SectionCard({
  title,
  subtitle,
  Icon,
  viewAllHref,
  className = '',
  children,
}: {
  title: string
  subtitle: string
  Icon: LucideIcon
  viewAllHref: string
  className?: string
  children: ReactNode
}) {
  return (
    <section
      className={`rounded-2xl border border-brand-100/70 bg-white p-4 card-shadow dark:border-slate-800 dark:bg-[#131822] sm:p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center text-brand-600 dark:text-brand-400">
            <Icon className="h-7 w-7" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[15px] font-extrabold text-ink dark:text-white sm:text-base">
              {title}
            </h2>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
        </div>
        <Link
          href={viewAllHref}
          className="inline-flex shrink-0 items-center gap-1 pt-1 text-xs font-semibold text-brand-600 transition hover:text-brand-800 dark:text-brand-400"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

const TILE_BASE =
  'group flex cursor-pointer flex-col items-center rounded-xl border border-brand-100/70 bg-brand-50/50 p-1.5 text-center transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-brand-500/50'

function ToolTile({ tool, onSelect }: { tool: AiToolItem; onSelect: (tool: AiToolItem) => void }) {
  return (
    <button type="button" onClick={() => onSelect(tool)} className={`${TILE_BASE} justify-start`}>
      <div className="relative aspect-[1/0.9] w-full overflow-hidden rounded-lg">
        <AiToolPreview kind={tool.previewKind} />
      </div>
      <span className="mt-1.5 flex min-h-[2.6em] items-center text-[11px] font-semibold leading-tight text-ink dark:text-slate-100 sm:text-xs">
        {tool.title}
      </span>
    </button>
  )
}

export function DashboardPage() {
  const router = useRouter()
  const [selectedTool, setSelectedTool] = useState<AiToolItem | null>(null)
  const [demoOpen, setDemoOpen] = useState(false)

  useEffect(() => {
    router.prefetch('/editor')
  }, [router])

  const textRemover = toolById('photo-text-remover')
  const colorize = toolById('bw-to-color')

  return (
    <div className="font-design min-h-dvh overflow-x-hidden bg-[#f5fcfc] text-ink dark:bg-[#0b0e14] dark:text-slate-100">
      <SiteHeader page="dashboard" onSelectTool={setSelectedTool} />

      <div className="flex pt-14 lg:pt-[60px]">
        {/* Sidebar (desktop) */}
        <aside className="relative hidden w-[210px] shrink-0 border-r border-brand-100/70 bg-white/80 dark:border-slate-800 dark:bg-[#10141d] lg:block xl:w-[238px]">
          <div className="sticky top-[60px] flex h-[calc(100dvh-60px)] min-h-[560px] flex-col overflow-hidden">
            <img
              src="/dashboard/ds-bg-1.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 w-[85%] select-none dark:opacity-30"
            />

            <nav className="relative z-10 space-y-1 px-5 pt-5">
              {SIDEBAR_LINKS.map(({ label, Icon, href, active }) => {
                const classes = `flex w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left text-[15px] font-medium transition ${
                  active
                    ? 'bg-brand-100/70 font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                    : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
                const icon = active ? (
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-600 text-white">
                    <Icon className="h-4 w-4" fill="currentColor" />
                  </span>
                ) : (
                  <Icon className="h-6 w-6 text-slate-500 dark:text-slate-400" strokeWidth={1.6} />
                )
                return href ? (
                  <Link key={label} href={href} className={classes}>
                    {icon}
                    <span>{label}</span>
                  </Link>
                ) : (
                  <button
                    key={label}
                    type="button"
                    title="Coming soon"
                    className={`${classes} cursor-default`}
                  >
                    {icon}
                    <span>{label}</span>
                  </button>
                )
              })}
            </nav>

            <div className="relative z-10 mx-5 mt-8 rounded-2xl border border-brand-100 bg-brand-50/80 p-4 text-center dark:border-brand-500/20 dark:bg-brand-950/30">
              <Crown className="mx-auto h-7 w-7 fill-amber-300 text-amber-500" />
              <p className="mt-2 text-[15px] font-bold text-ink dark:text-white">Upgrade to Pro</p>
              <p className="mt-1 text-xs leading-snug text-slate-500 dark:text-slate-400">
                Unlock more features and higher limits.
              </p>
              <Link
                href="/#cta-banner"
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700"
              >
                <span>Go Premium</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1">
          {/* Hero banner */}
          <section className="relative overflow-hidden">
            <img
              src="/dashboard/dashboard-bg.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-right dark:opacity-30"
            />

            <div className="relative mx-auto grid max-w-[1440px] items-center gap-4 px-4 py-5 sm:px-6 sm:py-7 lg:grid-cols-[44%_56%] lg:gap-2 lg:px-7 lg:py-6 xl:px-9 xl:py-5">
              {/* Left Hero Copy */}
              <div className="relative z-10 max-w-xl">
                <h1 className="text-[1.65rem] font-extrabold leading-[1.1] tracking-tight text-ink dark:text-white min-[400px]:text-[1.95rem] sm:text-[2.35rem] lg:text-[2.2rem] xl:text-[2.95rem] 2xl:text-[3.35rem]">
                  <span className="text-brand-600 dark:text-brand-400">AI</span> Image Editing Tools
                </h1>
                <p className="mt-2.5 max-w-md text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 sm:mt-3 sm:text-base lg:text-[15px] xl:mt-4 xl:max-w-lg xl:text-[17px]">
                  Powerful AI &amp; editing tools to transform your images with just a few clicks.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-5 sm:gap-3 xl:mt-6">
                  <Link
                    href="/editor"
                    prefetch
                    className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-700 sm:px-7 sm:py-3.5 sm:text-sm"
                  >
                    <Rocket className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span>Get Started</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDemoOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-brand-600 bg-white/80 px-5 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-50 dark:bg-transparent dark:text-brand-300 dark:hover:bg-brand-500/10 sm:px-7 sm:py-3 sm:text-sm"
                  >
                    <Play className="h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" />
                    <span>Watch Demo</span>
                  </button>
                </div>
              </div>

              {/* Right Hero Visual (anchored flush right with clean scaling on mobile, tablet & desktop) */}
              <div className="relative mx-auto aspect-[1120/500] w-full max-w-[440px] overflow-hidden sm:max-w-[540px] lg:mx-0 lg:aspect-[1180/512] lg:max-w-none">
                <img
                  src="/dashboard/dashboard-img.png"
                  alt="Before and after photo with Multi-Face Swap and Remove Background tools"
                  className="pointer-events-none absolute -right-[4%] top-0 h-full w-[154%] max-w-none select-none object-contain object-right"
                />
              </div>
            </div>
          </section>

          {/* Tool cards */}
          <div className="space-y-3.5 px-4 pb-4 pt-3.5 sm:px-5 lg:px-6">
            <div className="grid gap-3.5 xl:grid-cols-[85fr_100fr]">
              <SectionCard
                title="AI Face & Photo Tools"
                subtitle="Advanced AI tools for perfect portraits"
                Icon={ScanFace}
                viewAllHref="/#ai-tools"
              >
                <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3 sm:grid-cols-5">
                  {FACE_TOOLS.map((tool) => (
                    <ToolTile key={tool.id} tool={tool} onSelect={setSelectedTool} />
                  ))}
                </div>
              </SectionCard>

              <SectionCard
                title="Image Enhancement Tools"
                subtitle="Improve and enhance your images"
                Icon={WandSparkles}
                viewAllHref="/#ai-tools"
              >
                <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3 sm:grid-cols-5">
                  {ENHANCE_TOOLS.map((tool) => (
                    <ToolTile key={tool.id} tool={tool} onSelect={setSelectedTool} />
                  ))}
                </div>
              </SectionCard>
            </div>

            <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-[510fr_380fr_300fr]">
              <SectionCard
                title="Editing Tools"
                subtitle="Edit your images with ease"
                Icon={CropIcon}
                viewAllHref="/editor"
                className="md:col-span-2 xl:col-span-1"
              >
                <div className="grid grid-cols-2 gap-2 min-[400px]:grid-cols-3 sm:grid-cols-5">
                  {EDITING_TOOLS.map(({ label, tab, Icon, color }) => (
                    <Link
                      key={label}
                      href={`/editor?tab=${tab}`}
                      prefetch
                      className={`${TILE_BASE} justify-center gap-2.5 py-4`}
                    >
                      <Icon className={`h-8 w-8 sm:h-9 sm:w-9 ${color}`} strokeWidth={1.8} />
                      <span className="text-xs font-semibold text-ink dark:text-slate-100">
                        {label}
                      </span>
                    </Link>
                  ))}
                </div>
              </SectionCard>

              <SectionCard
                title="Utility Tools"
                subtitle="More tools for your images"
                Icon={ImageIcon}
                viewAllHref="/#ai-tools"
              >
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => textRemover && setSelectedTool(textRemover)}
                    className={`${TILE_BASE} justify-center gap-1.5 px-1.5 py-2.5 sm:gap-2 sm:px-2 sm:py-3`}
                  >
                    <Type className="h-7 w-7 text-blue-600 sm:h-9 sm:w-9" strokeWidth={2.4} />
                    <span className="text-[10.5px] font-semibold leading-tight text-ink dark:text-slate-100 sm:text-xs">
                      Photo Text Remover
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => colorize && setSelectedTool(colorize)}
                    className={`${TILE_BASE} justify-center gap-1.5 px-1.5 py-2.5 sm:gap-2 sm:px-2 sm:py-3`}
                  >
                    <Palette className="h-7 w-7 text-orange-500 sm:h-9 sm:w-9" strokeWidth={1.8} />
                    <span className="text-[10.5px] font-semibold leading-tight text-ink dark:text-slate-100 sm:text-xs">
                      B&amp;W to Color
                    </span>
                  </button>
                  <Link
                    href="/editor"
                    prefetch
                    className={`${TILE_BASE} justify-center gap-1.5 px-1.5 py-2.5 sm:gap-2 sm:px-2 sm:py-3`}
                  >
                    <ImageIcon className="h-7 w-7 text-emerald-500 sm:h-9 sm:w-9" strokeWidth={1.8} />
                    <span className="text-[10.5px] font-semibold leading-tight text-ink dark:text-slate-100 sm:text-xs">
                      {SITE_NAME} Studio
                    </span>
                  </Link>
                </div>
              </SectionCard>

              {/* Promo */}
              <section className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 p-5 text-white card-shadow">
                <div className="relative z-10 pr-16">
                  <h2 className="text-lg font-extrabold leading-tight sm:text-xl">
                    Edit Smarter with AI
                  </h2>
                  <ul className="mt-3 space-y-1.5 text-xs font-medium">
                    {['Fast & Easy', 'High Quality', '100% Free'].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="h-4 w-4 shrink-0 text-amber-300" strokeWidth={3} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Wand2
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-4 h-12 w-12 rotate-[-12deg] text-white/90 sm:h-14 sm:w-14"
                  strokeWidth={1.6}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-3 flex h-12 w-16 rotate-[-12deg] items-center justify-center rounded-xl bg-white/90 text-brand-600 shadow-lg sm:h-14 sm:w-18"
                >
                  <ImageIcon className="h-7 w-7 sm:h-8 sm:w-8" />
                </span>
                <div className="relative z-10 mt-5">
                  <Link
                    href="/editor"
                    prefetch
                    className="inline-flex items-center gap-2 rounded-xl bg-[#04423f] px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#03332f]"
                  >
                    <span>Start Editing</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </section>
            </div>
          </div>

          {/* Trust strip */}
          <div className="relative bg-[url('/dashboard/ds-footer-bg.png')] bg-cover bg-bottom bg-no-repeat px-4 pb-6 pt-6 sm:px-8 sm:pt-8">
            <div className="mx-auto grid max-w-4xl grid-cols-2 gap-x-3 gap-y-2.5 rounded-2xl bg-brand-100/65 px-3.5 py-3 backdrop-blur-sm dark:bg-slate-900/70 sm:flex sm:items-center sm:justify-between sm:rounded-full sm:px-10 sm:py-4">
              {TRUST_ITEMS.map(({ label, Icon }, idx) => (
                <div
                  key={label}
                  className={`flex items-center gap-2 text-[11px] font-semibold text-ink dark:text-slate-100 sm:gap-2.5 sm:text-sm ${
                    idx > 0 ? 'sm:border-l sm:border-brand-300/60 sm:pl-6' : ''
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0 text-brand-600 sm:h-7 sm:w-7" strokeWidth={1.8} />
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      <ToolActionModal
        tool={selectedTool}
        demoOpen={demoOpen}
        onClose={() => {
          setSelectedTool(null)
          setDemoOpen(false)
        }}
      />
    </div>
  )
}
