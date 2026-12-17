'use client'

import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  Zap,
} from 'lucide-react'
import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { BrandLogo } from '@/components/BrandLogo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useAuthStore } from '@/store/authStore'

type AuthMode = 'signin' | 'signup'

type AuthScreenProps = {
  initialMode?: AuthMode
  onAuthenticated?: () => void
}

export function AuthScreen({ initialMode = 'signin', onAuthenticated }: AuthScreenProps) {
  const signIn = useAuthStore((s) => s.signIn)
  const signUp = useAuthStore((s) => s.signUp)
  const continueAsGuest = useAuthStore((s) => s.continueAsGuest)

  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const res =
      mode === 'signup' ? signUp(name, email, password) : signIn(email, password)

    if (!res.ok) {
      setError(res.error ?? 'Authentication failed. Please check your details.')
      return
    }
    onAuthenticated?.()
  }

  const handleGuest = () => {
    setError(null)
    continueAsGuest()
    onAuthenticated?.()
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-gradient-to-br from-[#e7fbf7] via-[#f5fefc] to-white text-slate-900 dark:from-[#091516] dark:via-[#0d1118] dark:to-[#0b0d12] dark:text-slate-100">
      {/* Subtle decorative mint blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-teal-300/25 blur-3xl dark:bg-teal-600/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-200/35 blur-3xl dark:bg-emerald-700/10"
      />

      {/* Top Brand Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandLogo size="md" />
          <div>
            <span className="block text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              PIXORA
            </span>
            <span className="block text-[10px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
              Edit &bull; Enhance &bull; Transform
            </span>
          </div>
        </Link>

        <ThemeToggle />
      </header>

      {/* Main Split Auth Layout */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 pb-10 pt-2 sm:px-8 lg:py-8">
        <div className="grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Marketing / Visual Column (desktop only) */}
          <div className="hidden flex-col items-start lg:order-1 lg:col-span-6 lg:flex xl:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white/90 px-3 py-1 text-xs font-semibold text-teal-700 shadow-2xs dark:border-teal-500/30 dark:bg-teal-950/50 dark:text-teal-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Powerful AI Studio
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
              Smart Crop &amp; Photo Editing for{' '}
              <span className="relative inline-block text-teal-600 dark:text-teal-400">
                Everyone
                <svg
                  viewBox="0 0 180 14"
                  fill="none"
                  aria-hidden="true"
                  className="absolute -bottom-1.5 left-0 w-full"
                >
                  <path
                    d="M3 10C48 2 126 1 177 8"
                    stroke="#FACC15"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Sign in or create a free account to access all 12 AI photo tools — Face Swap,
              Background Removal, Cartoon &amp; Sketch styles, Colorization, plus our full browser
              PIXORA Studio.
            </p>

            {/* Feature Pills */}
            <div className="mt-6 grid w-full max-w-lg grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[
                { Icon: Zap, label: '12+ AI Editing Tools' },
                { Icon: ShieldCheck, label: 'Private Browser Processing' },
                { Icon: CheckCircle2, label: 'Structure, Vignette & Grain' },
                { Icon: Sparkles, label: 'Free Unlimited Access' },
              ].map(({ Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2.5 rounded-xl border border-teal-100/90 bg-white/80 px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span>{label}</span>
                </div>
              ))}
            </div>

            {/* Mini Visual Showcase */}
            <div className="mt-7 hidden w-full max-w-lg grid-cols-3 gap-3 sm:grid">
              <div className="overflow-hidden rounded-2xl border border-white bg-white p-1.5 shadow-md dark:border-slate-800 dark:bg-slate-900">
                <img
                  src="/images/sample-landscape.jpg"
                  alt="Change Background preview"
                  className="h-20 w-full rounded-xl object-cover"
                />
                <p className="mt-1.5 text-center text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  Change Background
                </p>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white bg-white p-1.5 shadow-md dark:border-slate-800 dark:bg-slate-900">
                <img
                  src="/images/portrait-man.jpg"
                  alt="Cartoon AI preview"
                  className="h-20 w-full rounded-xl object-cover saturate-150 contrast-125"
                />
                <p className="mt-1.5 text-center text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  Cartoon &amp; Sketch
                </p>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white bg-white p-1.5 shadow-md dark:border-slate-800 dark:bg-slate-900">
                <img
                  src="/images/portrait-man.jpg"
                  alt="Face Swap & Unblur preview"
                  className="h-20 w-full rounded-xl object-cover"
                />
                <p className="mt-1.5 text-center text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  Face Swap &amp; Unblur
                </p>
              </div>
            </div>
          </div>

          {/* Right Auth Card Column */}
          <div className="order-1 w-full lg:order-2 lg:col-span-6 xl:col-span-5">
            <div className="mx-auto w-full max-w-md rounded-3xl border border-teal-100 bg-white/95 p-6 shadow-xl shadow-teal-950/5 backdrop-blur-md dark:border-slate-800 dark:bg-[#131720]/95 sm:p-8">
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800/80">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin')
                    setError(null)
                  }}
                  className={`cursor-pointer rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
                    mode === 'signin'
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup')
                    setError(null)
                  }}
                  className={`cursor-pointer rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
                    mode === 'signup'
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  Sign Up Free
                </button>
              </div>

              <div className="mt-5">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {mode === 'signin' ? 'Welcome back!' : 'Create your free account'}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {mode === 'signin'
                    ? 'Sign in to access all AI tools and your editing workspace.'
                    : 'Start editing photos with AI tools in seconds — completely free.'}
                </p>
              </div>

              {error && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="auth-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Deepti Sharma"
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3.5 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={4}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password (min 4 chars)"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-11 text-sm text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-1 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 text-sm font-bold text-white shadow-md shadow-teal-600/20 transition hover:bg-teal-700"
                >
                  <span>{mode === 'signin' ? 'Sign In & Continue' : 'Create Account & Start'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Or quick access
                </span>
                <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              </div>

              <button
                type="button"
                onClick={handleGuest}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-4 text-xs font-bold text-teal-700 transition hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300 dark:hover:bg-teal-500/20 sm:text-sm"
              >
                <Sparkles className="h-4 w-4" />
                <span>Continue as Guest to Landing Page</span>
              </button>

              <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
                {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'signin' ? 'signup' : 'signin')
                    setError(null)
                  }}
                  className="cursor-pointer font-bold text-teal-600 hover:underline dark:text-teal-400"
                >
                  {mode === 'signin' ? 'Sign Up Free' : 'Sign In'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
