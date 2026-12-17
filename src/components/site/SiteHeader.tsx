import { Link, usePathname, useRouter } from 'expo-router'
import {
  CircleHelp,
  Crown,
  FolderOpen,
  Home,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  PenLine,
  Settings,
  X,
} from 'lucide-react-native'
import { useColorScheme } from 'nativewind'
import React, { useState } from 'react'
import { Modal, Pressable, Text, useWindowDimensions, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BrandLogo } from '@/components/BrandLogo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { SITE_NAME, SITE_TAGLINE } from '@/lib/brand'
import { useAuthStore } from '@/store/authStore'

export function SiteHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const user = useAuthStore((s) => s.user)
  const signOut = useAuthStore((s) => s.signOut)
  const { colorScheme } = useColorScheme()
  const isDark = colorScheme === 'dark'
  const { width } = useWindowDimensions()
  const isNarrow = width < 390
  const [drawerOpen, setDrawerOpen] = useState(false)

  const navigate = (href: '/' | '/dashboard' | '/editor' | '/login') => {
    setDrawerOpen(false)
    router.push(href)
  }

  return (
    <>
      <SafeAreaView
        edges={['top']}
        className="border-b border-brand-100/80 bg-white/95 dark:border-slate-800 dark:bg-[#0b0d12]"
      >
        <View className="flex-row items-center justify-between px-3 py-2.5 sm:px-4">
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => setDrawerOpen(true)}
              accessibilityLabel="Open navigation menu"
              className="h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white active:opacity-80 dark:border-slate-700 dark:bg-slate-800"
            >
              <Menu size={17} color={isDark ? '#e2e8f0' : '#0f172a'} />
            </Pressable>

            <Link href="/" asChild>
              <Pressable className="flex-row items-center gap-2 active:opacity-80">
                <BrandLogo size="sm" />
                <View>
                  <Text className="text-base font-extrabold tracking-tight text-ink dark:text-white">
                    {SITE_NAME}
                  </Text>
                  {!isNarrow ? (
                    <Text className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      {SITE_TAGLINE}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            </Link>
          </View>

          <View className="flex-row items-center gap-1.5">
            {pathname !== '/dashboard' && (
              <Pressable
                onPress={() => router.push('/dashboard')}
                className="flex-row items-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-2.5 py-1.5 active:opacity-80 dark:border-slate-700 dark:bg-slate-800"
              >
                <LayoutDashboard size={14} color={isDark ? '#6fd6c2' : '#02806a'} />
                {!isNarrow ? (
                  <Text className="text-xs font-semibold text-brand-700 dark:text-brand-300">
                    Dashboard
                  </Text>
                ) : null}
              </Pressable>
            )}

            {pathname !== '/editor' && (
              <Pressable
                onPress={() => router.push('/editor')}
                className="flex-row items-center gap-1 rounded-xl bg-brand-600 px-3 py-1.5 active:opacity-85"
              >
                <PenLine size={14} color="#ffffff" />
                <Text className="text-xs font-bold text-white">Studio</Text>
              </Pressable>
            )}

            <ThemeToggle />
          </View>
        </View>
      </SafeAreaView>

      <Modal
        visible={drawerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDrawerOpen(false)}
      >
        <View className="flex-1 flex-row bg-black/50">
          <SafeAreaView className="h-full w-72 bg-white px-5 py-4 dark:bg-[#11151d]">
            <View className="flex-row items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <View className="flex-row items-center gap-2.5">
                <BrandLogo size="sm" />
                <View>
                  <Text className="text-base font-extrabold text-ink dark:text-white">
                    {SITE_NAME}
                  </Text>
                  <Text className="text-[10px] text-slate-500 dark:text-slate-400">
                    {user ? user.name : 'Guest Creator'}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => setDrawerOpen(false)}
                className="h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <X size={16} color="#64748b" />
              </Pressable>
            </View>

            <View className="mt-4 gap-1.5">
              {[
                { label: 'Home', Icon: Home, onPress: () => navigate('/'), active: pathname === '/' },
                {
                  label: 'Dashboard',
                  Icon: LayoutDashboard,
                  onPress: () => navigate('/dashboard'),
                  active: pathname === '/dashboard',
                },
                {
                  label: 'All Tools',
                  Icon: LayoutGrid,
                  onPress: () => navigate('/'),
                  active: false,
                },
                {
                  label: 'Templates',
                  Icon: Layers,
                  onPress: () => navigate('/'),
                  active: false,
                },
                {
                  label: 'Photo Studio',
                  Icon: PenLine,
                  onPress: () => navigate('/editor'),
                  active: pathname === '/editor',
                },
                {
                  label: 'My Projects',
                  Icon: FolderOpen,
                  onPress: () => navigate('/dashboard'),
                  active: false,
                },
                {
                  label: 'Settings',
                  Icon: Settings,
                  onPress: () => navigate('/dashboard'),
                  active: false,
                },
                {
                  label: 'Help',
                  Icon: CircleHelp,
                  onPress: () => navigate('/'),
                  active: false,
                },
              ].map(({ label, Icon, onPress, active }) => (
                <Pressable
                  key={label}
                  onPress={onPress}
                  className={`flex-row items-center gap-3 rounded-xl px-3 py-3 ${
                    active ? 'bg-brand-50 dark:bg-brand-500/15' : ''
                  }`}
                >
                  <Icon size={18} color={active ? '#02806a' : '#64748b'} />
                  <Text
                    className={`text-sm font-semibold ${
                      active
                        ? 'text-brand-700 dark:text-brand-300'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/80 p-3.5 text-center dark:border-brand-500/20 dark:bg-brand-950/30">
              <View className="items-center">
                <Crown size={22} color="#f59e0b" fill="#fcd34d" />
                <Text className="mt-1.5 text-xs font-bold text-ink dark:text-white">
                  Upgrade to Pro
                </Text>
                <Text className="mt-0.5 text-center text-[10px] text-slate-500 dark:text-slate-400">
                  Unlock more features and higher limits.
                </Text>
                <Pressable
                  onPress={() => navigate('/editor')}
                  className="mt-2.5 w-full items-center rounded-lg bg-brand-600 py-2"
                >
                  <Text className="text-[11px] font-bold text-white">Go Premium</Text>
                </Pressable>
              </View>
            </View>

            <View className="mt-auto border-t border-slate-100 pt-4 dark:border-slate-800">
              {user ? (
                <Pressable
                  onPress={() => {
                    setDrawerOpen(false)
                    void signOut()
                  }}
                  className="flex-row items-center gap-2.5 rounded-xl bg-slate-100 px-3.5 py-3 dark:bg-slate-800"
                >
                  <LogOut size={16} color="#e11d48" />
                  <Text className="text-xs font-bold text-rose-600">Sign Out</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => navigate('/login')}
                  className="flex-row items-center justify-center gap-2 rounded-xl bg-brand-600 py-3"
                >
                  <LogIn size={16} color="#ffffff" />
                  <Text className="text-xs font-bold text-white">Sign In</Text>
                </Pressable>
              )}
            </View>
          </SafeAreaView>
          <Pressable className="flex-1" onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>
    </>
  )
}
