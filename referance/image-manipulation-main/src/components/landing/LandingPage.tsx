'use client'

import {
  ArrowRight,
  ChevronUp,
  Crop,
  Download,
  FlaskConical,
  Frame,
  Gem,
  Infinity as InfinityIcon,
  Play,
  Shapes,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Type,
  Upload,
  Wand2,
  Zap,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { SiteHeader } from '@/components/site/SiteHeader'
import { AI_TOOLS, EDITOR_TOOL_LINKS, type AiToolItem } from '@/lib/aiToolsCatalog'
import { SITE_NAME } from '@/lib/brand'
import type { EditorTab } from '@/types/editor'
import { AiToolPreview } from './AiToolPreview'
import { ToolActionModal } from './ToolActionModal'

const TESTIMONIALS = [
  {
    quote: 'Amazing tool! The face swap feature is so easy and fun to use!',
    name: 'Priya Sharma',
    avatar: '/images/portrait-woman.jpg',
  },
  {
    quote: 'Best online photo studio. Super fast and high quality!',
    name: 'Rahul Verma',
    avatar: '/images/portrait-man.jpg',
  },
  {
    quote: 'Finally, a tool that does everything — from background removal to cartoons!',
    name: 'Neha Kapoor',
    avatar: '/images/portrait-woman.jpg',
  },
]

const STEPS = [
  { step: '1', title: 'Upload Your Image', desc: 'Choose or drag & drop your photo', Icon: Upload },
  { step: '2', title: 'Choose a Tool', desc: 'Select from our powerful AI tools', Icon: Wand2 },
  { step: '3', title: 'Download Result', desc: 'Save your edited image instantly', Icon: Download },
]

const FEATURES = [
  { Icon: Zap, title: 'Lightning Fast', desc: 'Get results in seconds' },
  { Icon: ShieldCheck, title: 'Secure & Private', desc: 'Your data stays safe' },
  { Icon: InfinityIcon, title: 'Unlimited Usage', desc: 'Edit as much as you want' },
  { Icon: Gem, title: 'High Quality Output', desc: 'Stunning results every time' },
]

/** Number of tool tiles shown on phones before "View All Tools" is pressed. */
const MOBILE_TOOL_COUNT = 6

const SECTION_PILL =
  'inline-flex items-center rounded-full bg-brand-100/80 px-4 py-1 text-xs font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 sm:text-[13px]'

function SectionTitle({
  pill,
  children,
  subtitle,
}: {
  pill: string
  children: ReactNode
  subtitle?: string
}) {
  return (
    <div className="text-center">
      <span className={SECTION_PILL}>{pill}</span>
      <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink dark:text-white sm:text-3xl lg:text-[2.1rem]">
        {children}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-2 max-w-2xl text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
          {subtitle}
        </p>
      )}
    </div>
  )
}

function getStudioTabIcon(tab: EditorTab) {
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

export function LandingPage() {
  const router = useRouter()
  const [selectedTool, setSelectedTool] = useState<AiToolItem | null>(null)
  const [demoOpen, setDemoOpen] = useState(false)
  const [showAllTools, setShowAllTools] = useState(false)

  useEffect(() => {
    router.prefetch('/editor')
  }, [router])

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  useEffect(() => {
    const id = window.location.hash.replace('#', '')
    if (!id) return
    const timer = window.setTimeout(() => scrollToSection(id), 120)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className="font-design min-h-dvh overflow-x-hidden bg-white text-ink dark:bg-[#0b0e14] dark:text-slate-100">
      <SiteHeader page="home" onSelectTool={setSelectedTool} onScrollTo={scrollToSection} />

      <main className="min-w-0 pt-14 lg:pt-[60px]">
        {/* Hero */}
        <section id="hero" className="relative scroll-mt-14 overflow-hidden lg:scroll-mt-[60px]">
          <img
            src="/home-page/hero-bg.jpg"
            alt=""
            aria-hidden="true"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-[76%_center] dark:opacity-25 sm:object-right"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/80 via-white/35 to-transparent dark:from-[#0b0e14]/85 dark:via-[#0b0e14]/45 sm:hidden"
          />

          <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <div className="grid items-center sm:grid-cols-[46%_54%] lg:grid-cols-[44%_56%]">
              {/* Text column */}
              <div className="relative z-10 pb-5 pt-4 sm:py-8 lg:py-10">
                <span className="hidden items-center gap-1.5 rounded-full bg-brand-100/80 px-3 py-1 text-xs font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 sm:inline-flex">
                  <Sparkles className="h-3.5 w-3.5" />
                  Powerful AI Tools
                </span>

                <h1 className="max-w-[88%] text-[1.6rem] font-extrabold leading-[1.08] tracking-tight text-ink dark:text-white min-[375px]:text-[1.75rem] sm:mt-3 sm:max-w-none sm:text-[2.35rem] lg:text-[3rem] xl:text-[3.5rem]">
                  AI Image Editing{' '}
                  <span className="sm:inline">
                    Tools for{' '}
                  </span>
                  <span className="relative inline-block bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent">
                    Everyone
                    <svg
                      viewBox="0 0 210 16"
                      fill="none"
                      aria-hidden="true"
                      className="absolute -bottom-2 left-0 hidden w-full sm:block"
                    >
                      <path
                        d="M3 12C56 3 142 2 207 9"
                        stroke="#FACC15"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>

                <p className="mt-2 max-w-[56%] text-[12px] leading-snug text-slate-700 dark:text-slate-300 sm:mt-3.5 sm:max-w-md sm:text-sm sm:leading-relaxed lg:mt-4 lg:max-w-lg lg:text-base">
                  Edit, enhance and transform your images with our advanced AI tools.
                  <span className="hidden sm:inline">
                    {' '}
                    Swap faces, remove backgrounds, convert to cartoon and much more — all in one
                    place!
                  </span>
                </p>

                <div className="mt-3.5 flex flex-col items-start gap-2 sm:mt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('ai-tools')}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-700 sm:px-6 sm:py-3 sm:text-sm"
                  >
                    <span>Explore All Tools</span>
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDemoOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-brand-600 bg-white/80 px-5 py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-50 dark:bg-transparent dark:text-brand-300 dark:hover:bg-brand-500/10 sm:px-6 sm:py-2.5 sm:text-sm"
                  >
                    <Play className="h-3.5 w-3.5 fill-current sm:h-4 sm:w-4" />
                    <span>Watch Demo</span>
                  </button>
                </div>

                <div className="relative z-20 mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/85 py-0.5 pl-0.5 pr-2 shadow-xs ring-1 ring-white/80 backdrop-blur-xs dark:bg-slate-900/80 dark:ring-slate-700/60 sm:mt-4 sm:gap-2 sm:py-1 sm:pl-1 sm:pr-3 lg:mt-5">
                  <div className="flex -space-x-2 sm:-space-x-2.5">
                    {[
                      { src: '/images/portrait-woman.jpg', pos: 'object-[50%_18%]' },
                      { src: '/images/portrait-man.jpg', pos: 'object-top' },
                      { src: '/home-page/hero-img.png', pos: 'object-[55%_14%] bg-brand-50' },
                    ].map(({ src, pos }, idx) => (
                      <img
                        key={idx}
                        src={src}
                        alt=""
                        className={`h-5 w-5 rounded-full border-[1.5px] border-white object-cover shadow-xs dark:border-slate-900 sm:h-8 sm:w-8 sm:border-2 ${pos}`}
                      />
                    ))}
                    <img
                      src="/images/portrait-man.jpg"
                      alt=""
                      className="hidden h-8 w-8 rounded-full border-2 border-white object-cover object-top shadow-xs dark:border-slate-900 sm:block"
                    />
                  </div>
                  <p className="whitespace-nowrap text-[9.5px] font-semibold tracking-tight text-slate-800 dark:text-slate-200 sm:text-xs sm:tracking-normal">
                    Trusted by 1M+ Happy Users
                  </p>
                </div>
              </div>

              {/* Visual column */}
              <div className="pointer-events-none absolute bottom-0 right-0 h-[74%] w-[56%] max-w-[260px] sm:pointer-events-auto sm:relative sm:h-auto sm:w-full sm:max-w-none">
                <div className="relative h-full w-full sm:aspect-[1.64]">
                  <img
                    src="/home-page/hero-img.png"
                    alt="Smiling creator pointing at AI image tools"
                    fetchPriority="high"
                    decoding="async"
                    className="absolute bottom-0 right-[-10%] h-full w-auto max-w-none object-contain object-bottom sm:left-[10%] sm:right-auto sm:h-full"
                  />

                  {/* Floating tool cards (tablet / desktop) */}
                  <button
                    type="button"
                    onClick={() => setSelectedTool(AI_TOOLS[1])}
                    aria-label="Open Single Face Swap"
                    className="absolute left-[11%] top-[2%] hidden w-[23%] cursor-pointer transition hover:-translate-y-1 sm:block"
                  >
                    <img src="/home-page/hero-img2.png" alt="Face Swap" className="w-full" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTool(AI_TOOLS[9])}
                    aria-label="Open Change Background"
                    className="absolute left-[1%] top-[34%] hidden w-[25%] cursor-pointer transition hover:-translate-y-1 sm:block"
                  >
                    <img
                      src="/home-page/hero-img1.png"
                      alt="Change Background"
                      className="w-full"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTool(AI_TOOLS[4])}
                    aria-label="Open Image to Cartoon"
                    className="absolute right-[2%] top-[7%] hidden w-[24%] cursor-pointer transition hover:-translate-y-1 sm:block"
                  >
                    <img src="/home-page/hero-img3.png" alt="Cartoon" className="w-full" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTool(AI_TOOLS[3])}
                    aria-label="Open Image to Pencil Sketch"
                    className="absolute right-[1%] top-[47%] hidden w-[24%] cursor-pointer transition hover:-translate-y-1 sm:block"
                  >
                    <img src="/home-page/hero-img4.png" alt="Pencil Sketch" className="w-full" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Studio Tools */}
        <section
          id="studio-tools"
          className="scroll-mt-14 border-y border-brand-100/80 bg-white px-4 py-5 dark:border-slate-800/80 dark:bg-[#0e121a] sm:px-6 lg:scroll-mt-[60px] lg:px-8"
        >
          <div className="mx-auto max-w-[1400px]">
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-brand-500" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  {SITE_NAME} Studio Tools
                </h2>
              </div>
              <Link
                href="/editor"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 transition hover:text-brand-700 dark:text-brand-400"
              >
                <span>Open Full Studio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-3">
              {EDITOR_TOOL_LINKS.map((item) => {
                const Icon = getStudioTabIcon(item.id)
                return (
                  <Link
                    key={item.id}
                    href={`/editor?tab=${item.id}`}
                    className="group flex items-center gap-3 rounded-2xl border border-slate-200/85 bg-slate-50/60 p-3 transition hover:-translate-y-0.5 hover:border-brand-400 hover:bg-white hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-brand-500/50 dark:hover:bg-slate-900"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-500/15 dark:text-brand-400">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-ink dark:text-white">
                        {item.title}
                      </span>
                      <span className="block truncate text-[10px] text-slate-500 dark:text-slate-400">
                        {item.description}
                      </span>
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        {/* Our AI Tools */}
        <section
          id="ai-tools"
          className="scroll-mt-14 px-4 pb-7 pt-5 sm:px-6 sm:pb-8 lg:scroll-mt-[60px] lg:px-8 lg:pt-6"
        >
          <div className="mx-auto max-w-[1400px]">
            <div className="text-center">
              <div className="inline-flex items-center gap-3">
                <span className="hidden h-px w-10 bg-brand-300 sm:block" />
                <span className={SECTION_PILL}>Our AI Tools</span>
                <span className="hidden h-px w-10 bg-brand-300 sm:block" />
              </div>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink dark:text-white sm:text-3xl lg:text-[2rem]">
                Everything You Need for{' '}
                <span className="text-brand-600 dark:text-brand-400">Image Editing</span>
              </h2>
              <p className="mx-auto mt-1.5 max-w-2xl text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
                A complete suite of AI-powered tools to edit and enhance your photos effortlessly.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:gap-3.5 xl:grid-cols-6">
              {AI_TOOLS.map((tool, index) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setSelectedTool(tool)}
                  className={`group cursor-pointer flex-col overflow-hidden rounded-2xl border border-brand-100 bg-brand-50/40 p-2 text-left card-shadow transition hover:-translate-y-1 hover:border-brand-300 hover:bg-white dark:border-slate-800 dark:bg-[#131822] dark:hover:border-brand-500/60 sm:p-2.5 ${
                    index >= MOBILE_TOOL_COUNT && !showAllTools ? 'hidden sm:flex' : 'flex'
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/80 dark:border-slate-800">
                    <AiToolPreview kind={tool.previewKind} />
                    {tool.badge && (
                      <span className="absolute left-1.5 top-1.5 rounded-md bg-slate-900/75 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-xs">
                        {tool.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2.5 text-center text-[11px] font-extrabold leading-snug text-ink transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400 sm:text-[13px]">
                    {tool.title}
                  </h3>
                  <p className="mt-1 hidden text-center text-[11px] leading-snug text-slate-500 dark:text-slate-400 sm:block">
                    {tool.description}
                  </p>
                </button>
              ))}
            </div>

            {!showAllTools && AI_TOOLS.length > MOBILE_TOOL_COUNT && (
              <div className="mt-5 flex justify-center sm:hidden">
                <button
                  type="button"
                  onClick={() => setShowAllTools(true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-700/20 transition hover:bg-brand-700"
                >
                  <span>View All Tools</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-14 px-4 py-4 sm:px-6 lg:scroll-mt-[60px] lg:px-8"
        >
          <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#d8f6ef] via-[#e9fbf7] to-[#d4f4ec] px-5 py-6 dark:from-[#0c1b1b] dark:via-[#0f161f] dark:to-[#0c1a19] sm:px-7 lg:py-7">
            <div className="grid items-center gap-5 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-7">
              {/* From this... */}
              <div className="hidden lg:block">
                <div className="-rotate-6 rounded-xl border-[6px] border-white bg-white pb-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <img
                    src="/images/sample-landscape.jpg"
                    alt="Original photo before editing"
                    loading="lazy"
                    decoding="async"
                    className="h-28 w-32 rounded-md object-cover brightness-95 contrast-90 saturate-75 xl:h-32 xl:w-36"
                  />
                  <p className="-mb-4 mt-1.5 text-center font-script text-lg text-slate-600 dark:text-slate-300">
                    From this...
                  </p>
                </div>
              </div>

              <div className="grid items-center gap-6 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)] xl:gap-4">
                <div className="text-center lg:text-left">
                  <span className="inline-flex rounded-full bg-white/80 px-3.5 py-1 text-xs font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                    How It Works
                  </span>
                  <h2 className="mt-2.5 text-2xl font-extrabold leading-tight tracking-tight text-ink dark:text-white sm:text-3xl">
                    Edit Your Images
                    <br />
                    in <span className="text-brand-600 dark:text-brand-400">3 Simple Steps</span>
                  </h2>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                    Get started in seconds and enjoy the power of AI.
                  </p>
                  <Link
                    href="/editor"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-700/20 transition hover:bg-brand-700"
                  >
                    <span>Start Editing Free</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
                  {STEPS.map(({ step, title, desc, Icon }, idx) => (
                    <div key={step} className="contents">
                      <div className="relative flex flex-col items-center rounded-2xl bg-white/45 px-3 pb-4 pt-3 text-center dark:bg-slate-900/60">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-extrabold text-white">
                          {step}
                        </span>
                        <Icon className="mt-2 h-10 w-10 text-brand-500" strokeWidth={1.6} />
                        <h3 className="mt-2 text-[13px] font-extrabold text-ink dark:text-white">
                          {title}
                        </h3>
                        <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                          {desc}
                        </p>
                      </div>
                      {idx < STEPS.length - 1 && (
                        <ArrowRight className="hidden h-5 w-5 self-center text-brand-500 sm:block" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* ...to this! */}
              <div className="hidden lg:block">
                <div className="rotate-6 rounded-xl border-[6px] border-white bg-white pb-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <img
                    src="/images/sample-landscape.jpg"
                    alt="Enhanced photo after editing"
                    loading="lazy"
                    decoding="async"
                    className="h-28 w-32 rounded-md object-cover saturate-125 contrast-110 xl:h-32 xl:w-36"
                  />
                  <p className="-mb-4 mt-1.5 text-center font-script text-lg text-brand-700 dark:text-brand-300">
                    ...to this!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why choose us */}
        <section
          id="why-choose-us"
          className="scroll-mt-14 px-4 py-6 sm:px-6 lg:scroll-mt-[60px] lg:px-8 lg:py-7"
        >
          <div className="mx-auto max-w-[1400px]">
            <SectionTitle pill="Why Choose Us">
              Your Trusted{' '}
              <span className="text-brand-600 dark:text-brand-400">AI Image Editing</span> Partner
            </SectionTitle>

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {FEATURES.map(({ Icon, title, desc }) => (
                <div
                  key={title}
                  className="flex flex-col items-center gap-2 rounded-full bg-brand-50/70 px-4 py-3 text-center dark:bg-slate-900/70 sm:flex-row sm:gap-3.5 sm:px-4 sm:text-left"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 sm:h-14 sm:w-14">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-xs font-extrabold text-ink dark:text-white sm:text-sm">
                      {title}
                    </h3>
                    <p className="mt-0.5 text-[10px] text-slate-600 dark:text-slate-400 sm:text-xs">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section
          id="testimonials"
          className="scroll-mt-14 px-4 pb-7 sm:px-6 lg:scroll-mt-[60px] lg:px-8"
        >
          <div className="mx-auto max-w-[1400px] rounded-[2rem] bg-gradient-to-br from-[#d8f6ef] to-[#e9fbf7] px-4 py-6 dark:from-[#0e1d1c] dark:to-[#111722] sm:px-8">
            <SectionTitle pill="What Our Users Say">Loved by Millions Around the World</SectionTitle>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center gap-4 rounded-2xl bg-white p-4 card-shadow dark:bg-slate-900"
                >
                  <img
                    src={item.avatar}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-14 shrink-0 rounded-full object-cover object-top ring-2 ring-brand-100 dark:ring-brand-500/30"
                  />
                  <div className="min-w-0">
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                    <div className="mt-2 flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-1 text-xs font-bold text-ink dark:text-white">
                      &mdash; {item.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA banner + footer */}
        <section id="cta-banner" className="relative scroll-mt-14 text-white lg:scroll-mt-[60px]">
          <div className="bg-white dark:bg-[#0b0e14]">
            <img
              src="/home-page/footer-bg.png"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="pointer-events-none block h-12 w-full select-none object-cover object-top sm:h-16 lg:h-20"
            />
          </div>
          <div className="-mt-px bg-gradient-to-r from-[#006d65] via-[#004f53] to-[#004f53]">
            <div className="mx-auto max-w-[1400px] px-5 pb-6 pt-3 sm:px-8 lg:pt-4">
              <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Ready to Transform Your Images?
                  </h2>
                  <p className="mt-1.5 text-xs text-brand-50/90 sm:text-sm">
                    Try our AI Image Editing Tools today &ndash; It&apos;s free and super easy!
                  </p>
                </div>

                <div className="flex w-full flex-col items-start gap-5 sm:w-auto sm:flex-row sm:items-center sm:gap-10">
                  <Link
                    href="/editor"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-extrabold text-brand-800 shadow-lg transition hover:bg-brand-50"
                  >
                    <span>Start Editing Free</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <div className="relative hidden sm:block">
                    <p className="-rotate-3 font-script text-3xl leading-none text-white">
                      Edit Smarter. Create Better.
                    </p>
                    <svg
                      viewBox="0 0 260 12"
                      fill="none"
                      aria-hidden="true"
                      className="mt-1 w-56 -rotate-2"
                    >
                      <path
                        d="M3 8C64 2 190 2 257 7"
                        stroke="#FACC15"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Footer links */}
              <footer className="mt-8 border-t border-white/15 pt-6">
                <div className="grid grid-cols-2 gap-6 text-[13px] sm:grid-cols-4">
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-base font-extrabold">{SITE_NAME}</p>
                    <p className="mt-2 max-w-xs text-xs leading-relaxed text-brand-50/75">
                      Fast browser-based photo editing, shape cutouts, social sizes, color grading
                      and AI tools &mdash; completely free.
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
                      Studio Tools
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {EDITOR_TOOL_LINKS.map((item) => (
                        <li key={item.id}>
                          <Link
                            href={`/editor?tab=${item.id}`}
                            className="text-brand-50/75 transition hover:text-white"
                          >
                            {item.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
                      AI Photo Tools
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {[
                        AI_TOOLS[0],
                        AI_TOOLS[1],
                        AI_TOOLS[8],
                        AI_TOOLS[9],
                        AI_TOOLS[4],
                        AI_TOOLS[3],
                      ].map((tool) => (
                        <li key={tool.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedTool(tool)}
                            className="cursor-pointer text-left text-brand-50/75 transition hover:text-white"
                          >
                            {tool.title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-white">
                      Explore
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {[
                        { id: 'hero', label: 'Home' },
                        { id: 'ai-tools', label: 'All 12 Tools' },
                        { id: 'how-it-works', label: 'How It Works' },
                        { id: 'why-choose-us', label: 'Why Choose Us' },
                        { id: 'testimonials', label: 'Reviews' },
                      ].map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => scrollToSection(item.id)}
                            className="cursor-pointer text-brand-50/75 transition hover:text-white"
                          >
                            {item.label}
                          </button>
                        </li>
                      ))}
                      <li>
                        <Link href="/editor" className="font-semibold text-white hover:underline">
                          Open {SITE_NAME} Studio &rarr;
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-5 text-center text-xs text-brand-50/70 sm:flex-row sm:text-left">
                  <p>
                    &copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-4">
                    <span className="text-[11px]">Supports PNG &bull; JPG &bull; WEBP &bull; GIF</span>
                    <button
                      type="button"
                      onClick={() => scrollToSection('hero')}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/25 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white/10"
                    >
                      <span>Back to top</span>
                      <ChevronUp className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </footer>
            </div>
          </div>
        </section>
      </main>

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
