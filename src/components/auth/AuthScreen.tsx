import { useRouter } from 'expo-router'
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles, User } from 'lucide-react-native'
import React, { useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'
import { BrandLogo } from '@/components/BrandLogo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { SITE_NAME, SITE_TAGLINE } from '@/lib/brand'
import { useAuthStore } from '@/store/authStore'

type AuthMode = 'signin' | 'signup'

type AuthScreenProps = {
  initialMode?: AuthMode
}

export function AuthScreen({ initialMode = 'signin' }: AuthScreenProps) {
  const router = useRouter()
  const signIn = useAuthStore((s) => s.signIn)
  const signUp = useAuthStore((s) => s.signUp)
  const continueAsGuest = useAuthStore((s) => s.continueAsGuest)

  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (submitting) return
    setError(null)
    setSubmitting(true)
    try {
      const res =
        mode === 'signup'
          ? await signUp(name, email, password)
          : await signIn(email, password)

      if (!res.ok) {
        setError(res.error ?? 'Authentication failed. Please check your details.')
        return
      }
      router.replace('/dashboard')
    } finally {
      setSubmitting(false)
    }
  }

  const handleGuest = async () => {
    setError(null)
    await continueAsGuest()
    router.replace('/dashboard')
  }

  return (
    <SafeAreaView className="flex-1 bg-[#e7fbf7] dark:bg-[#0b0d12]">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="flex-grow px-5 py-4 justify-between"
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => router.replace('/')}
              className="flex-row items-center gap-2.5"
            >
              <BrandLogo size="md" />
              <View>
                <Text className="text-base font-extrabold tracking-tight text-ink dark:text-white">
                  {SITE_NAME}
                </Text>
                <Text className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {SITE_TAGLINE}
                </Text>
              </View>
            </Pressable>
            <ThemeToggle />
          </View>

          <View className="mt-4 items-center">
            <Text className="text-center text-xl font-extrabold text-ink dark:text-white">
              Smart Crop &amp; Photo Editing for{' '}
              <Text className="text-brand-600 dark:text-brand-400">Everyone</Text>
            </Text>
            <Svg width={120} height={10} viewBox="0 0 180 14" fill="none">
              <Path
                d="M3 10C48 2 126 1 177 8"
                stroke="#FACC15"
                strokeWidth={5}
                strokeLinecap="round"
              />
            </Svg>
          </View>

          <View className="my-5 rounded-3xl border border-teal-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131720]">
            <View className="mb-5 flex-row gap-1.5 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
              <Pressable
                onPress={() => {
                  setMode('signin')
                  setError(null)
                }}
                className={`flex-1 items-center rounded-xl py-2.5 ${
                  mode === 'signin' ? 'bg-brand-600' : ''
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    mode === 'signin'
                      ? 'text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Sign In
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setMode('signup')
                  setError(null)
                }}
                className={`flex-1 items-center rounded-xl py-2.5 ${
                  mode === 'signup' ? 'bg-brand-600' : ''
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    mode === 'signup'
                      ? 'text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Sign Up Free
                </Text>
              </Pressable>
            </View>

            <Text className="text-2xl font-extrabold text-ink dark:text-white">
              {mode === 'signin' ? 'Welcome back' : 'Create your studio'}
            </Text>
            <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {mode === 'signin'
                ? 'Sign in to access your PIXORA workspace and tools.'
                : 'Start editing photos, applying filters, and exporting in HD.'}
            </Text>

            {error ? (
              <View className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 dark:border-rose-900/60 dark:bg-rose-950/40">
                <Text className="text-xs font-medium text-rose-700 dark:text-rose-300">
                  {error}
                </Text>
              </View>
            ) : null}

            <View className="mt-5 gap-3.5">
              {mode === 'signup' ? (
                <View>
                  <Text className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name
                  </Text>
                  <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 dark:border-slate-700 dark:bg-slate-900">
                    <User size={16} color="#64748b" />
                    <TextInput
                      value={name}
                      onChangeText={setName}
                      placeholder="Deepti Sharma"
                      placeholderTextColor="#94a3b8"
                      className="ml-2.5 flex-1 py-3 text-sm text-ink dark:text-white"
                    />
                  </View>
                </View>
              ) : null}

              <View>
                <Text className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Email Address
                </Text>
                <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 dark:border-slate-700 dark:bg-slate-900">
                  <Mail size={16} color="#64748b" />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor="#94a3b8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className="ml-2.5 flex-1 py-3 text-sm text-ink dark:text-white"
                  />
                </View>
              </View>

              <View>
                <Text className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Password
                </Text>
                <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 dark:border-slate-700 dark:bg-slate-900">
                  <Lock size={16} color="#64748b" />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Minimum 4 characters"
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={!showPassword}
                    className="ml-2.5 flex-1 py-3 text-sm text-ink dark:text-white"
                  />
                  <Pressable onPress={() => setShowPassword((v) => !v)}>
                    {showPassword ? (
                      <EyeOff size={16} color="#64748b" />
                    ) : (
                      <Eye size={16} color="#64748b" />
                    )}
                  </Pressable>
                </View>
              </View>
            </View>

            <Pressable
              onPress={() => void handleSubmit()}
              disabled={submitting}
              className="mt-6 flex-row items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3.5 active:opacity-85"
            >
              <Text className="text-sm font-bold text-white">
                {mode === 'signin' ? 'Sign In' : 'Create Account'}
              </Text>
              <ArrowRight size={16} color="#ffffff" />
            </Pressable>

            <Pressable
              onPress={() => void handleGuest()}
              className="mt-3 flex-row items-center justify-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 py-3 active:opacity-85 dark:border-slate-700 dark:bg-slate-800"
            >
              <Sparkles size={15} color="#08a88d" />
              <Text className="text-xs font-bold text-brand-700 dark:text-brand-300">
                Continue as Guest
              </Text>
            </Pressable>
          </View>

          <Text className="pb-2 text-center text-[11px] text-slate-400">
            {SITE_NAME} • {SITE_TAGLINE}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
