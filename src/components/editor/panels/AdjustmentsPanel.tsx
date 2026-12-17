import { Brush, Check, Eraser, RotateCcw, X } from 'lucide-react-native'
import React, { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Switch, Text, View } from 'react-native'
import Svg, { Polygon, Rect } from 'react-native-svg'
import { bakeEffectsToFile } from '@/lib/imageProcessing/exportSkia'
import { useEditorStore } from '@/store/editorStore'
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_FILTER,
  DEFAULT_FRAME,
  type ImageAdjustments,
  type MosaicPattern,
} from '@/types/editor'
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
      { key: 'blur', label: 'Blur', min: 0, max: 20, step: 0.5, defaultValue: 0, unit: 'px' },
      { key: 'opacity', label: 'Opacity', min: 10, max: 100, defaultValue: 100, unit: '%' },
    ],
  },
  {
    id: 'structure',
    label: 'Structure',
    fields: [
      { key: 'detail', label: 'Detail', min: 0, max: 100, defaultValue: 0 },
      { key: 'gradation', label: 'Gradation', min: -100, max: 100, defaultValue: 0 },
    ],
  },
  {
    id: 'effects',
    label: 'Vignette & Grain',
    fields: [
      { key: 'vignette', label: 'Vignette', min: 0, max: 100, defaultValue: 0 },
      { key: 'grainIntensity', label: 'Film Grain', min: 0, max: 100, defaultValue: 0, unit: '%' },
      { key: 'grainRoughness', label: 'Grain Roughness', min: 0, max: 100, defaultValue: 50, unit: '%' },
    ],
  },
]

const MOSAIC_PATTERNS: { id: MosaicPattern; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'hexagon', label: 'Hexagon' },
]

function MosaicTileIcon({ pattern }: { pattern: MosaicPattern }) {
  if (pattern === 'square') {
    const shades = ['#cbd5e1', '#94a3b8', '#64748b', '#475569', '#64748b', '#e2e8f0', '#334155', '#94a3b8', '#475569']
    return (
      <Svg width={22} height={22} viewBox="0 0 30 30">
        {shades.map((fill, i) => (
          <Rect key={i} x={(i % 3) * 10} y={Math.floor(i / 3) * 10} width={10} height={10} fill={fill} />
        ))}
      </Svg>
    )
  }
  if (pattern === 'triangle') {
    return (
      <Svg width={22} height={22} viewBox="0 0 30 30">
        <Polygon points="0,0 15,0 7.5,15" fill="#94a3b8" />
        <Polygon points="15,0 30,0 22.5,15" fill="#475569" />
        <Polygon points="7.5,15 22.5,15 15,0" fill="#cbd5e1" />
        <Polygon points="0,15 15,15 7.5,30" fill="#64748b" />
        <Polygon points="15,15 30,15 22.5,30" fill="#94a3b8" />
        <Polygon points="7.5,30 22.5,30 15,15" fill="#334155" />
      </Svg>
    )
  }
  return (
    <Svg width={22} height={22} viewBox="0 0 30 30">
      <Polygon points="15,2 25,8 25,22 15,28 5,22 5,8" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.5" />
      <Polygon points="15,8 20,11 20,19 15,22 10,19 10,11" fill="#94a3b8" />
    </Svg>
  )
}

function countModified(fields: SliderField[], adjustments: ImageAdjustments): number {
  return fields.reduce((acc, f) => (adjustments[f.key] !== f.defaultValue ? acc + 1 : acc), 0)
}

export function AdjustmentsPanel() {
  const image = useEditorStore((s) => s.image)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const setAdjustments = useEditorStore((s) => s.setAdjustments)
  const resetAdjustments = useEditorStore((s) => s.resetAdjustments)
  const commitState = useEditorStore((s) => s.commitState)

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
  const [applying, setApplying] = useState(false)

  const currentFields = GROUPS.find((g) => g.id === activeGroup)?.fields ?? GROUPS[0].fields
  const hasAnyAdjustment =
    Object.keys(DEFAULT_ADJUSTMENTS).some((k) => {
      const key = k as keyof ImageAdjustments
      return adjustments[key] !== DEFAULT_ADJUSTMENTS[key]
    }) ||
    filter.preset !== 'none' ||
    frame.style !== 'none'

  const handleApplyAll = async () => {
    if (!image || applying || !hasAnyAdjustment) return
    setApplying(true)
    try {
      const baked = await bakeEffectsToFile(image, adjustments, filter, frame)
      if (baked) {
        commitState({
          image: baked,
          adjustments: { ...DEFAULT_ADJUSTMENTS },
          filter: { ...DEFAULT_FILTER },
          frame: { ...DEFAULT_FRAME },
        })
      }
    } finally {
      setApplying(false)
    }
  }

  return (
    <View>
      <View className="mb-2.5 flex-row items-center justify-between">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-1.5">
            {GROUPS.map((g) => {
              const active = g.id === activeGroup && !isMosaicMode
              const modCount =
                countModified(g.fields, adjustments) + (g.id === 'effects' && adjustments.invert ? 1 : 0)
              return (
                <Pressable
                  key={g.id}
                  onPress={() => {
                    setIsMosaicMode(false)
                    setActiveGroup(g.id)
                  }}
                  className={`flex-row items-center gap-1 rounded-xl px-3 py-1.5 ${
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
                  {modCount > 0 ? (
                    <View
                      className={`h-4 min-w-[16px] items-center justify-center rounded-full px-1 ${
                        active ? 'bg-white/25' : 'bg-brand-100 dark:bg-brand-500/25'
                      }`}
                    >
                      <Text
                        className={`text-[9px] font-bold ${
                          active ? 'text-white' : 'text-brand-700 dark:text-brand-300'
                        }`}
                      >
                        {modCount}
                      </Text>
                    </View>
                  ) : null}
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

        <View className="ml-2 flex-row items-center gap-1.5">
          {hasAnyAdjustment && !isMosaicMode ? (
            <Pressable
              onPress={() => void handleApplyAll()}
              disabled={applying}
              className="flex-row items-center gap-1 rounded-xl bg-brand-600 px-2.5 py-1.5"
            >
              {applying ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Check size={12} color="#ffffff" />
              )}
              <Text className="text-[11px] font-bold text-white">Apply</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={resetAdjustments}
            className="flex-row items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 dark:border-slate-700"
          >
            <RotateCcw size={12} color="#64748b" />
            <Text className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Reset
            </Text>
          </Pressable>
        </View>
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
                  className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border py-2 ${
                    active
                      ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/20'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <MosaicTileIcon pattern={p.id} />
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
