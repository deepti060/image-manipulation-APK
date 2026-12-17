import { create } from 'zustand'

export type AuthUser = {
  name: string
  email: string
}

type StoredAccount = {
  name: string
  email: string
  password: string
}

const SESSION_KEY = 'pixora_user_session'
const LEGACY_SESSION_KEYS = ['cropcraft_user_session', 'ai_image_editor_session']
const ACCOUNTS_KEY = 'pixora_user_accounts'
const SIGNED_OUT_KEY = 'pixora_signed_out'

export const DEFAULT_USER: AuthUser = {
  name: 'Deepti',
  email: 'deepti@pixora.ai',
}

type AuthStore = {
  user: AuthUser | null
  hydrated: boolean
  hydrate: () => void
  signIn: (email: string, password: string) => { ok: boolean; error?: string }
  signUp: (name: string, email: string, password: string) => { ok: boolean; error?: string }
  continueAsGuest: () => void
  signOut: () => void
}

function readAccounts(): StoredAccount[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY)
    return raw ? (JSON.parse(raw) as StoredAccount[]) : []
  } catch {
    return []
  }
}

function saveSession(user: AuthUser | null) {
  if (typeof window === 'undefined') return
  try {
    if (user) {
      window.localStorage.removeItem(SIGNED_OUT_KEY)
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    } else {
      window.localStorage.setItem(SIGNED_OUT_KEY, '1')
      window.localStorage.removeItem(SESSION_KEY)
      LEGACY_SESSION_KEYS.forEach((k) => window.localStorage.removeItem(k))
    }
  } catch {
    // Ignore storage quota errors
  }
}

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Creator'
  return local
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: DEFAULT_USER,
  hydrated: false,

  hydrate: () => {
    if (typeof window === 'undefined') return
    try {
      if (window.localStorage.getItem(SIGNED_OUT_KEY) === '1') {
        set({ user: null, hydrated: true })
        return
      }
      const raw =
        window.localStorage.getItem(SESSION_KEY) ??
        LEGACY_SESSION_KEYS.map((k) => window.localStorage.getItem(k)).find(Boolean) ??
        null
      if (!raw) {
        saveSession(DEFAULT_USER)
        set({ user: DEFAULT_USER, hydrated: true })
        return
      }
      const parsed = JSON.parse(raw) as AuthUser
      if (
        !parsed?.name ||
        parsed.email === 'guest@imageeditor.ai' ||
        parsed.email === 'deepti@cropcraft.ai' ||
        parsed.name.trim().toLowerCase() === 'sandip'
      ) {
        saveSession(DEFAULT_USER)
        set({ user: DEFAULT_USER, hydrated: true })
        return
      }
      set({ user: parsed, hydrated: true })
    } catch {
      set({ user: DEFAULT_USER, hydrated: true })
    }
  },

  signIn: (email, password) => {
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' }
    }
    if (password.trim().length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' }
    }

    const accounts = readAccounts()
    const existing = accounts.find((a) => a.email === cleanEmail)
    if (existing && existing.password !== password) {
      return { ok: false, error: 'Incorrect password for this account.' }
    }

    const user: AuthUser = {
      name: existing?.name || deriveNameFromEmail(cleanEmail),
      email: cleanEmail,
    }
    saveSession(user)
    set({ user, hydrated: true })
    return { ok: true }
  },

  signUp: (name, email, password) => {
    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()
    if (cleanName.length < 2) {
      return { ok: false, error: 'Please enter your full name.' }
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' }
    }
    if (password.trim().length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' }
    }

    const accounts = readAccounts()
    const filtered = accounts.filter((a) => a.email !== cleanEmail)
    filtered.push({ name: cleanName, email: cleanEmail, password })
    try {
      window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(filtered))
    } catch {
      // Ignore storage quota errors
    }

    const user: AuthUser = { name: cleanName, email: cleanEmail }
    saveSession(user)
    set({ user, hydrated: true })
    return { ok: true }
  },

  continueAsGuest: () => {
    saveSession(DEFAULT_USER)
    set({ user: DEFAULT_USER, hydrated: true })
  },

  signOut: () => {
    saveSession(null)
    set({ user: null })
  },
}))
