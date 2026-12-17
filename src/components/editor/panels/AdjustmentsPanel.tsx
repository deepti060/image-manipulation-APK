import { Brush, Check, Eraser, RotateCcw, X } from 'lucide-react-native'
import React, { useState } from 'react'
import { Pressable, ScrollView, Switch, Text, View } from 'react-native'
import { useEditorStore } from '@/store/editorStore'
import type { ImageAdjustments, MosaicPattern } from '@/types/editor'
import { RangeSlider } from '../ui/RangeSlider'

type SliderField = {
  key: Exclude<keyof ImageAdjustments, 'invert' | 'straighten'>
  label: string
  min: number
  max: number
  step?: number
  defaultValue: number
  unit?: string
}

const GROUPS: { id: string; label: string; fields: SliderField[] }[] = [
  {
    id: 'light',
    label: 'Light',
    fields: [
      { key: 'brightness', label: 'Brightness', min: -100, max: 100, defaultValue: 0 },
      { key: 'contrast', label: 'Contrast', min: -100, max: 100, defaultValue: 0 },
      { key: 'exposure', label: 'Exposure', min: -100, max: 100, defaultValue: 0 },
      { key: 'highlights', label: 'Highlights', min: -100, max: 100, defaultValue: 0 },
      { key: 'shadows', label: 'Shadows', min: -100, max: 100, defaultValue: 0 },
    ],
  },
  {
    id: 'color',
    label: 'Color',
    fields: [
      { key: 'saturation', label: 'Saturation', min: -100, max: 100, defaultValue: 0 },
      { key: 'temperature', label: 'Temperature', min: -100, max: 100, defaultValue: 0 },
      { key: 'tint', label: 'Tint', min: -100, max: 100, defaultValue: 0 },
    ],
  },
  {
    id: 'detail',
    label: 'Detail',
    fields: [
      { key: 'sharpness', label: 'Sharpness', min: 0, max: 100, defaultValue: 0 },
      { key: 'detail', label: 'Detail', min: 0, max: 100, defaultValue: 0 },
      { key: 'gradation', label: 'Gradation', min: -100, max: 100, defaultValue: 0 },
      { key: 'blur', label: 'Blur', min: 0, max: 20, step: 0.5, defaultValue: 0, unit: 'px' },
      { key: 'opacity', label: 'Opacity', min: 10, max: 100, defaultValue: 100, unit: '%' },
    ],
  },
  {
    id: 'effects',
    label: 'Effects',
    fields: [
      { key: 'vignette', label: 'Vignette', min: 0, max: 100, defaultValue: 0 },
      { key: 'grainIntensity', label: 'Film Grain', min: 0, max: 100, defaultValue: 0 },
      { key: 'grainRoughness', label: 'Grain Roughness', min: 0, max: 100, defaultValue: 50, unit: '%' },
    ],
  },
]

const MOSAIC_PATTERNS: { id: MosaicPattern; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'hexagon', label: 'Hexagon' },
]

export function AdjustmentsPanel() {
  const adjustments = useEditorStore((s) => s.adjustments)
  const setAdjustments = useEditorStore((s) => s.setAdjustments)
  const resetAdjustments = useEditorStore((s) => s.resetAdjustments)

  const isMosaicMode = useEditorStore((s) => s.isMosaicMode)
  const mosaicPattern = useEditorStore((s) => s.mosaicPattern)
  const mosaicIntensity = useEditorStore((s) => s.mosaicIntensity)
  const mosaicBrushMode = useEditorStore((s) => s.mosaicBrushMode)
  const mosaicBrushSize = useEditorStore((s) => s.mosaicBrushSize)
  const setIsMosaicMode = useEditorStore((s) => s.setIsMosaicMode)
  const setMosaicPattern = useEditorStore((s) => s.setMosaicPattern)
  const setMosaicIntensity = useEditorStore((s) => s.setMosaicIntensity)
  const setMosaicBrushMode = useEditorStore((s) => s.setMosaicBrushMode)
  const setMosaicBrushSize = useEditorStore((s) => s.setMosaicBrushSize)
  const triggerMosaicApply = useEditorStore((s) => s.triggerMosaicApply)
  const triggerMosaicCancel = useEditorStore((s) => s.triggerMosaicCancel)

  const [activeGroup, setActiveGroup] = useState('light')

  const currentFields = GROUPS.find((g) => g.id === activeGroup)?.fields ?? GROUPS[0].fields

  return (
    <View>
      <View className="mb-2.5 flex-row items-center justify-between">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-1.5">
            {GROUPS.map((g) => {
              const active = g.id === activeGroup && !isMosaicMode
              return (
                <Pressable
                  key={g.id}
                  onPress={() => {
                    setIsMosaicMode(false)
                    setActiveGroup(g.id)
                  }}
                  className={`rounded-xl px-3 py-1.5 ${
                    active ? 'bg-brand-600' : 'bg-slate-100 dark:bg-slate-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {g.label}
                  </Text>
                </Pressable>
              )
            })}
            <Pressable
              onPress={() => {
                setActiveGroup('mosaic')
                setIsMosaicMode(true)
              }}
              className={`rounded-xl px-3 py-1.5 ${
                isMosaicMode ? 'bg-brand-600' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  isMosaicMode ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Mosaic
              </Text>
            </Pressable>
          </View>
        </ScrollView>

        <Pressable
          onPress={resetAdjustments}
          className="ml-2 flex-row items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 dark:border-slate-700"
        >
          <RotateCcw size={12} color="#64748b" />
          <Text className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Reset
          </Text>
        </Pressable>
      </View>

      {isMosaicMode ? (
        <ScrollView showsVerticalScrollIndicator={false} className="max-h-52">
          <View className="mb-2.5 flex-row gap-1.5">
            {MOSAIC_PATTERNS.map((p) => {
              const active = mosaicPattern === p.id
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setMosaicPattern(p.id)}
                  className={`flex-1 items-center rounded-xl border py-2 ${
                    active
                      ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/20'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active ? 'text-brand-700 dark:text-brand-300' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {p.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>

          <View className="mb-2.5 flex-row gap-2">
            <Pressable
              onPress={() => setMosaicBrushMode('add')}
              className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border py-2 ${
                mosaicBrushMode === 'add'
                  ? 'border-brand-600 bg-brand-600'
                  : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
              }`}
            >
              <Brush size={14} color={mosaicBrushMode === 'add' ? '#ffffff' : '#64748b'} />
              <Text
                className={`text-xs font-bold ${
                  mosaicBrushMode === 'add' ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Brush
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMosaicBrushMode('erase')}
              className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border py-2 ${
                mosaicBrushMode === 'erase'
                  ? 'border-brand-600 bg-brand-600'
                  : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
              }`}
            >
              <Eraser size={14} color={mosaicBrushMode === 'erase' ? '#ffffff' : '#64748b'} />
              <Text
                className={`text-xs font-bold ${
                  mosaicBrushMode === 'erase' ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Erase
              </Text>
            </Pressable>
          </View>

          <RangeSlider
            label="Brush Size"
            value={mosaicBrushSize}
            min={8}
            max={64}
            defaultValue={24}
            unit="px"
            onChange={setMosaicBrushSize}
          />
          <RangeSlider
            label="Pixel Size"
            value={mosaicIntensity}
            min={8}
            max={60}
            defaultValue={24}
            onChange={setMosaicIntensity}
          />

          <View className="mt-1 flex-row gap-2">
            <Pressable
              onPress={triggerMosaicApply}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2"
            >
              <Check size={14} color="#ffffff" />
              <Text className="text-xs font-bold text-white">Done</Text>
            </Pressable>
            <Pressable
              onPress={triggerMosaicCancel}
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 dark:border-slate-700 dark:bg-slate-800"
            >
              <X size={14} color="#64748b" />
              <Text className="text-xs font-bold text-slate-600 dark:text-slate-300">Clear</Text>
            </Pressable>
          </View>
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} className="max-h-52">
          {currentFields.map((field) => (
            <RangeSlider
              key={field.key}
              label={field.label}
              value={adjustments[field.key]}
              min={field.min}
              max={field.max}
              step={field.step}
              defaultValue={field.defaultValue}
              unit={field.unit}
              onChange={(val) => setAdjustments({ [field.key]: val })}
            />
          ))}

          {activeGroup === 'effects' ? (
            <View className="mt-1 flex-row items-center justify-between py-1">
              <Text className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Invert Colors
              </Text>
              <Switch
                value={adjustments.invert}
                onValueChange={(v) => setAdjustments({ invert: v })}
                trackColor={{ false: '#cbd5e1', true: '#08a88d' }}
              />
            </View>
          ) : null}
        </ScrollView>
      )}
    </View>
  )
}
