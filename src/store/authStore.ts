import AsyncStorage from '@react-native-async-storage/async-storage'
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
const ACCOUNTS_KEY = 'pixora_user_accounts'
const SIGNED_OUT_KEY = 'pixora_signed_out'

export const DEFAULT_USER: AuthUser = {
  name: 'Deepti',
  email: 'deepti@pixora.ai',
}

type AuthStore = {
  user: AuthUser | null
  hydrated: boolean
  hydrate: () => Promise<void>
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signUp: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  continueAsGuest: () => Promise<void>
  signOut: () => Promise<void>
}

async function readAccounts(): Promise<StoredAccount[]> {
  try {
    const raw = await AsyncStorage.getItem(ACCOUNTS_KEY)
    return raw ? (JSON.parse(raw) as StoredAccount[]) : []
  } catch {
    return []
  }
}

async function saveSession(user: AuthUser | null): Promise<void> {
  try {
    if (user) {
      await AsyncStorage.removeItem(SIGNED_OUT_KEY)
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user))
    } else {
      await AsyncStorage.setItem(SIGNED_OUT_KEY, '1')
      await AsyncStorage.removeItem(SESSION_KEY)
    }
  } catch {
    // Ignore storage errors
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

  hydrate: async () => {
    try {
      const signedOut = await AsyncStorage.getItem(SIGNED_OUT_KEY)
      if (signedOut === '1') {
        set({ user: null, hydrated: true })
        return
      }
      const raw = await AsyncStorage.getItem(SESSION_KEY)
      if (!raw) {
        await saveSession(DEFAULT_USER)
        set({ user: DEFAULT_USER, hydrated: true })
        return
      }
      const parsed = JSON.parse(raw) as AuthUser
      if (!parsed?.name) {
        await saveSession(DEFAULT_USER)
        set({ user: DEFAULT_USER, hydrated: true })
        return
      }
      set({ user: parsed, hydrated: true })
    } catch {
      set({ user: DEFAULT_USER, hydrated: true })
    }
  },

  signIn: async (email, password) => {
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' }
    }
    if (password.trim().length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' }
    }

    const accounts = await readAccounts()
    const existing = accounts.find((a) => a.email === cleanEmail)
    if (existing && existing.password !== password) {
      return { ok: false, error: 'Incorrect password for this account.' }
    }

    const user: AuthUser = {
      name: existing?.name || deriveNameFromEmail(cleanEmail),
      email: cleanEmail,
    }
    await saveSession(user)
    set({ user, hydrated: true })
    return { ok: true }
  },

  signUp: async (name, email, password) => {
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

    const accounts = await readAccounts()
    const filtered = accounts.filter((a) => a.email !== cleanEmail)
    filtered.push({ name: cleanName, email: cleanEmail, password })
    try {
      await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(filtered))
    } catch {
      // Ignore storage errors
    }

    const user: AuthUser = { name: cleanName, email: cleanEmail }
    await saveSession(user)
    set({ user, hydrated: true })
    return { ok: true }
  },

  continueAsGuest: async () => {
    await saveSession(DEFAULT_USER)
    set({ user: DEFAULT_USER, hydrated: true })
  },

  signOut: async () => {
    await saveSession(null)
    set({ user: null })
  },
}))
