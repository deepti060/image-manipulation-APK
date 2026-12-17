import {
  Canvas,
  ColorMatrix,
  Image as SkiaImage,
  Paint,
  useImage,
  type SkImage,
} from '@shopify/react-native-skia'
import { Check, RotateCcw } from 'lucide-react-native'
import React, { useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { bakeEffectsToFile } from '@/lib/imageProcessing/exportSkia'
import { FILTER_CATEGORIES } from '@/lib/imageProcessing/filters'
import { buildSkiaColorMatrix } from '@/lib/imageProcessing/skiaColorMatrix'
import { useEditorStore } from '@/store/editorStore'
import { DEFAULT_ADJUSTMENTS, DEFAULT_FILTER, DEFAULT_FRAME } from '@/types/editor'
import { RangeSlider } from '../ui/RangeSlider'

function FilterThumb({ skImage, presetId }: { skImage: SkImage | null; presetId: string }) {
  const matrix = useMemo(
    () => buildSkiaColorMatrix(DEFAULT_ADJUSTMENTS, { preset: presetId, intensity: 100 }),
    [presetId],
  )

  if (!skImage) {
    return <View className="h-12 w-12 rounded-lg bg-slate-200 dark:bg-slate-700" />
  }

  return (
    <View className="h-12 w-12 overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-700">
      <Canvas style={{ width: 48, height: 48 }}>
        <SkiaImage image={skImage} x={0} y={0} width={48} height={48} fit="cover">
          <Paint>
            <ColorMatrix matrix={matrix} />
          </Paint>
        </SkiaImage>
      </Canvas>
    </View>
  )
}

export function FiltersPanel() {
  const image = useEditorStore((s) => s.image)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const setFilter = useEditorStore((s) => s.setFilter)
  const resetFilter = useEditorStore((s) => s.resetFilter)
  const commitState = useEditorStore((s) => s.commitState)
  const [selectedCategory, setSelectedCategory] = useState(FILTER_CATEGORIES[0].id)
  const [applying, setApplying] = useState(false)
  const skImage = useImage(image?.src ?? null)

  const currentCategory =
    FILTER_CATEGORIES.find((c) => c.id === selectedCategory) ?? FILTER_CATEGORIES[0]

  const handleApplyFilter = async () => {
    if (!image || applying || filter.preset === 'none') return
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
            {FILTER_CATEGORIES.map((cat) => {
              const active = cat.id === selectedCategory
              const hasActivePreset = cat.presets.some((p) => p.id === filter.preset)
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setSelectedCategory(cat.id)}
                  className={`flex-row items-center gap-1 rounded-xl px-3 py-1.5 ${
                    active ? 'bg-brand-600' : 'bg-slate-100 dark:bg-slate-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active ? 'text-white' : hasActivePreset ? 'text-brand-600 dark:text-brand-400' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </ScrollView>

        <View className="ml-2 flex-row items-center gap-1.5">
          {filter.preset !== 'none' ? (
            <Pressable
              onPress={() => void handleApplyFilter()}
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
            onPress={resetFilter}
            className="flex-row items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 dark:border-slate-700"
          >
            <RotateCcw size={12} color="#64748b" />
            <Text className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Original
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => setFilter({ preset: 'none' })}
            className={`items-center rounded-xl border p-1.5 ${
              filter.preset === 'none'
                ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/20'
                : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <FilterThumb skImage={skImage} presetId="none" />
            <Text
              className={`mt-1 text-[10px] font-bold ${
                filter.preset === 'none'
                  ? 'text-brand-700 dark:text-brand-300'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              Original
            </Text>
          </Pressable>

          {currentCategory.presets.map((preset) => {
            const active = filter.preset === preset.id
            return (
              <Pressable
                key={preset.id}
                onPress={() =>
                  setFilter({
                    preset: preset.id,
                    intensity: filter.preset === 'none' ? 100 : filter.intensity,
                  })
                }
                className={`items-center rounded-xl border p-1.5 ${
                  active
                    ? 'border-brand-600 bg-brand-600'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <View className="relative">
                  <FilterThumb skImage={skImage} presetId={preset.id} />
                  {active ? (
                    <View className="absolute right-1 top-1 h-4 w-4 items-center justify-center rounded-full bg-brand-600">
                      <Check size={10} color="#ffffff" />
                    </View>
                  ) : null}
                </View>
                <Text
                  numberOfLines={1}
                  className={`mt-1 max-w-[56px] text-[10px] font-bold ${
                    active ? 'text-white' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {preset.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </ScrollView>

      {filter.preset !== 'none' ? (
        <RangeSlider
          label="Filter Intensity"
          value={filter.intensity}
          min={0}
          max={100}
          defaultValue={100}
          unit="%"
          onChange={(v) => setFilter({ intensity: v })}
        />
      ) : null}
    </View>
  )
}
