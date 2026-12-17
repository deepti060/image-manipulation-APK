import '../global.css'

import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { BrandLogo } from '@/components/BrandLogo'
import { SITE_NAME, SITE_TAGLINE } from '@/lib/brand'
import { useAuthStore } from '@/store/authStore'

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const hydrate = useAuthStore((s) => s.hydrate)
  const hydrated = useAuthStore((s) => s.hydrated)
  const [introDone, setIntroDone] = useState(false)

  useEffect(() => {
    void hydrate().finally(() => {
      void SplashScreen.hideAsync()
    })
    const timer = setTimeout(() => setIntroDone(true), 650)
    return () => clearTimeout(timer)
  }, [hydrate])

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="dashboard" />
          <Stack.Screen name="editor" />
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
        </Stack>

        {!hydrated || !introDone ? (
          <View className="absolute inset-0 items-center justify-center bg-[#eafaf6] dark:bg-[#0b0e14]">
            <BrandLogo size="xl" />
            <Text className="mt-4 text-2xl font-extrabold tracking-tight text-ink dark:text-white">
              {SITE_NAME}
            </Text>
            <Text className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              {SITE_TAGLINE}
            </Text>
            <ActivityIndicator size="small" color="#08a88d" className="mt-5" />
          </View>
        ) : null}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
