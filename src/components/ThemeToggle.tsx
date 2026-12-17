import { Moon, Sun } from 'lucide-react-native'
import { useColorScheme } from 'nativewind'
import React from 'react'
import { Pressable } from 'react-native'

export function ThemeToggle() {
  const { colorScheme, toggleColorScheme } = useColorScheme()
  const isDark = colorScheme === 'dark'

  return (
    <Pressable
      onPress={toggleColorScheme}
      accessibilityLabel="Toggle color theme"
      className="h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white active:opacity-80 dark:border-slate-700 dark:bg-slate-800"
    >
      {isDark ? (
        <Sun size={18} color="#facc15" />
      ) : (
        <Moon size={18} color="#334155" />
      )}
    </Pressable>
  )
}
