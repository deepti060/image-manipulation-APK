import { Canvas, ImageSVG, useSVG } from '@shopify/react-native-skia'
import { RotateCcw } from 'lucide-react-native'
import React, { useState } from 'react'
import { Pressable, ScrollView, Switch, Text, View } from 'react-native'
import { FRAME_SVG_ASSETS } from '@/lib/frameSvgAssets'
import { FRAME_CATEGORIES, type FrameOption } from '@/lib/imageProcessing/framesCatalog'
import { useEditorStore } from '@/store/editorStore'
import { ColorPickerGrid } from '../ui/ColorPickerGrid'
import { RangeSlider } from '../ui/RangeSlider'

function FrameThumb({ option }: { option: FrameOption }) {
  const asset = option.svgPath ? FRAME_SVG_ASSETS[option.svgPath] : undefined
  const svg = useSVG(asset ?? null)

  if (svg) {
    return (
      <View className="h-10 w-10 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700">
        <Canvas style={{ width: 40, height: 40 }}>
          <ImageSVG svg={svg} x={0} y={0} width={40} height={40} />
        </Canvas>
      </View>
    )
  }

  return (
    <View
      style={{
        backgroundColor: option.defaultColor ?? '#e2e8f0',
        borderColor: option.accentColor ?? '#94a3b8',
      }}
      className="h-10 w-10 rounded-lg border-2"
    />
  )
}

export function FramesPanel() {
  const frame = useEditorStore((s) => s.frame)
  const setFrame = useEditorStore((s) => s.setFrame)
  const resetFrame = useEditorStore((s) => s.resetFrame)
  const [selectedCategory, setSelectedCategory] = useState(FRAME_CATEGORIES[0].id)

  const currentCategory =
    FRAME_CATEGORIES.find((c) => c.id === selectedCategory) ?? FRAME_CATEGORIES[0]

  const isPolaroid = frame.style.startsWith('polaroid')
  const isShadow = frame.style.startsWith('shadow')

  return (
    <View>
      <View className="mb-2.5 flex-row items-center justify-between">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-1.5">
            {FRAME_CATEGORIES.map((cat) => {
              const active = cat.id === selectedCategory
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setSelectedCategory(cat.id)}
                  className={`rounded-xl px-3 py-1.5 ${
                    active ? 'bg-brand-600' : 'bg-slate-100 dark:bg-slate-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </ScrollView>

        <Pressable
          onPress={resetFrame}
          className="ml-2 flex-row items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 dark:border-slate-700"
        >
          <RotateCcw size={12} color="#64748b" />
          <Text className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            None
          </Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => setFrame({ style: 'none' })}
            className={`items-center justify-center rounded-xl border px-3.5 py-2.5 ${
              frame.style === 'none'
                ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/20'
                : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                frame.style === 'none'
                  ? 'text-brand-700 dark:text-brand-300'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              No Frame
            </Text>
          </Pressable>

          {currentCategory.options.map((opt) => {
            const active = frame.style === opt.id
            return (
              <Pressable
                key={opt.id}
                onPress={() =>
                  setFrame({
                    style: opt.id,
                    color: opt.defaultColor ?? frame.color,
                  })
                }
                className={`items-center justify-center rounded-xl border p-1.5 ${
                  active
                    ? 'border-brand-600 bg-brand-600'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <FrameThumb option={opt} />
                <Text
                  numberOfLines={1}
                  className={`mt-1 max-w-[60px] text-[10px] font-bold ${
                    active ? 'text-white' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </ScrollView>

      {frame.style !== 'none' ? (
        <ScrollView showsVerticalScrollIndicator={false} className="max-h-48">
          {isPolaroid ? (
            <>
              <RangeSlider
                label="Outer Frame Size"
                value={frame.outerSize}
                min={0}
                max={100}
                defaultValue={15}
                onChange={(v) => setFrame({ outerSize: v })}
              />
              <RangeSlider
                label="Inner Mat Size"
                value={frame.innerSize}
                min={0}
                max={100}
                defaultValue={10}
                onChange={(v) => setFrame({ innerSize: v })}
              />
              <RangeSlider
                label="Bottom Caption Height"
                value={frame.captionSize}
                min={0}
                max={240}
                defaultValue={120}
                onChange={(v) => setFrame({ captionSize: v })}
              />
              <RangeSlider
                label="Photo Corner Radius"
                value={frame.polaroidRadius}
                min={0}
                max={100}
                defaultValue={0}
                onChange={(v) => setFrame({ polaroidRadius: v })}
              />
              <ColorPickerGrid
                label="Inner Mat Color"
                value={frame.innerColor}
                onChange={(innerColor) => setFrame({ innerColor })}
              />
            </>
          ) : isShadow ? (
            <>
              <RangeSlider
                label="Border Size"
                value={frame.shadowBorderSize}
                min={0}
                max={100}
                defaultValue={14}
                onChange={(v) => setFrame({ shadowBorderSize: v })}
              />
              <RangeSlider
                label="Shadow Intensity"
                value={frame.shadowIntensity}
                min={0}
                max={100}
                defaultValue={30}
                unit="%"
                onChange={(v) => setFrame({ shadowIntensity: v })}
              />
              <RangeSlider
                label="Shadow Angle"
                value={frame.shadowAngle}
                min={0}
                max={360}
                defaultValue={90}
                unit="°"
                onChange={(v) => setFrame({ shadowAngle: v })}
              />
              <RangeSlider
                label="Shadow Distance"
                value={frame.shadowDistance}
                min={0}
                max={30}
                defaultValue={4}
                onChange={(v) => setFrame({ shadowDistance: v })}
              />
              <ColorPickerGrid
                label="Shadow Color"
                value={frame.shadowColor}
                onChange={(shadowColor) => setFrame({ shadowColor })}
              />
              <View className="mb-2 flex-row items-center justify-between py-1">
                <Text className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Transparent Border
                </Text>
                <Switch
                  value={frame.transparentBorder}
                  onValueChange={(transparentBorder) => setFrame({ transparentBorder })}
                  trackColor={{ false: '#cbd5e1', true: '#08a88d' }}
                />
              </View>
            </>
          ) : (
            <>
              <RangeSlider
                label="Frame Thickness"
                value={frame.thickness}
                min={1}
                max={25}
                defaultValue={4}
                unit="%"
                onChange={(v) => setFrame({ thickness: v })}
              />
              <RangeSlider
                label="Corner Radius"
                value={frame.cornerRadius}
                min={0}
                max={40}
                defaultValue={12}
                unit="px"
                onChange={(v) => setFrame({ cornerRadius: v })}
              />
            </>
          )}

          <ColorPickerGrid
            label="Frame Color"
            value={frame.color}
            onChange={(color) => setFrame({ color })}
          />
        </ScrollView>
      ) : null}
    </View>
  )
}
