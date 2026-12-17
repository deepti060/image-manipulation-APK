import { Check } from 'lucide-react-native'
import React from 'react'
import { Pressable, Text, View } from 'react-native'

const PRESET_COLORS = [
  '#ffffff',
  '#f8fafc',
  '#0f172a',
  '#000000',
  '#08a88d',
  '#0ea5e9',
  '#6366f1',
  '#ec4899',
  '#f43f5e',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#a855f7',
  '#78350f',
]

type ColorPickerGridProps = {
  label?: string
  value: string
  colors?: string[]
  allowTransparent?: boolean
  onChange: (color: string) => void
}

export function ColorPickerGrid({
  label,
  value,
  colors = PRESET_COLORS,
  allowTransparent = false,
  onChange,
}: ColorPickerGridProps) {
  return (
    <View className="mb-3">
      {label ? (
        <Text className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </Text>
      ) : null}
      <View className="flex-row flex-wrap gap-2">
        {allowTransparent ? (
          <Pressable
            onPress={() => onChange('transparent')}
            className={`h-7 w-7 items-center justify-center rounded-full border ${
              value === 'transparent'
                ? 'border-brand-600 bg-slate-100'
                : 'border-slate-300 bg-white'
            }`}
          >
            <Text className="text-[10px] font-bold text-slate-500">∅</Text>
          </Pressable>
        ) : null}
        {colors.map((color) => {
          const selected = value.toLowerCase() === color.toLowerCase()
          const isLight =
            color.toLowerCase() === '#ffffff' ||
            color.toLowerCase() === '#f8fafc' ||
            color.toLowerCase() === '#d1d5db' ||
            color.toLowerCase() === '#eab308' ||
            color.toLowerCase() === '#facc15'
          return (
            <Pressable
              key={color}
              onPress={() => onChange(color)}
              style={{ backgroundColor: color }}
              className={`h-7 w-7 items-center justify-center rounded-full border ${
                selected ? 'border-brand-600 border-2' : 'border-slate-300 dark:border-slate-600'
              }`}
            >
              {selected ? <Check size={13} color={isLight ? '#0f172a' : '#ffffff'} /> : null}
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
