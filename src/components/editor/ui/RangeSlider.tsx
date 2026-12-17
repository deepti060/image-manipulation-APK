import Slider from '@react-native-community/slider'
import { useColorScheme } from 'nativewind'
import React from 'react'
import { Pressable, Text, View } from 'react-native'

type RangeSliderProps = {
  label: string
  value: number
  min: number
  max: number
  step?: number
  defaultValue?: number
  unit?: string
  onChange: (value: number) => void
}

export function RangeSlider({
  label,
  value,
  min,
  max,
  step = 1,
  defaultValue,
  unit = '',
  onChange,
}: RangeSliderProps) {
  const { colorScheme } = useColorScheme()
  const isDark = colorScheme === 'dark'
  const displayVal = Number.isInteger(step) ? Math.round(value) : value.toFixed(1)

  return (
    <View className="mb-2.5">
      <View className="mb-1 flex-row items-center justify-between">
        <Pressable
          onLongPress={() => {
            if (defaultValue !== undefined) onChange(defaultValue)
          }}
        >
          <Text className="text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</Text>
        </Pressable>
        <Text className="text-xs font-bold tabular-nums text-brand-600 dark:text-brand-400">
          {displayVal}
          {unit}
        </Text>
      </View>
      <Slider
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor="#08a88d"
        maximumTrackTintColor={isDark ? '#334155' : '#e2e8f0'}
        thumbTintColor="#029a80"
      />
    </View>
  )
}
