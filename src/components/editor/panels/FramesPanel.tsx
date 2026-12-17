import { Canvas, ImageSVG, Skia } from '@shopify/react-native-skia'
import { Check, RotateCcw } from 'lucide-react-native'
import React, { useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Switch, Text, View } from 'react-native'
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg'
import { FRAME_SVG_XML } from '@/lib/frameSvgXml'
import { bakeEffectsToFile } from '@/lib/imageProcessing/exportSkia'
import {
  FRAME_CATEGORIES,
  type FrameGroupSection,
  type FrameOption,
} from '@/lib/imageProcessing/framesCatalog'
import { useEditorStore } from '@/store/editorStore'
import { DEFAULT_ADJUSTMENTS, DEFAULT_FILTER, DEFAULT_FRAME } from '@/types/editor'
import { ColorPickerGrid } from '../ui/ColorPickerGrid'
import { RangeSlider } from '../ui/RangeSlider'

const POLAROID_PALETTE = ['#ffffff', '#d1d5db', '#0f172a', '#3b82f6', '#22c55e', '#eab308']
const SHADOW_PALETTE = ['#ffffff', '#d1d5db', '#000000', '#2563eb', '#22c55e', '#facc15']

function FrameThumb({ option }: { option: FrameOption }) {
  const skSvg = useMemo(() => {
    if (!option.svgPath) return null
    const xml = FRAME_SVG_XML[option.svgPath]
    return xml ? Skia.SVG.MakeFromString(xml) : null
  }, [option.svgPath])

  if (skSvg) {
    return (
      <View className="h-10 w-10 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700">
        <Canvas style={{ width: 40, height: 40 }}>
          <ImageSVG svg={skSvg} x={0} y={0} width={40} height={40} />
        </Canvas>
      </View>
    )
  }

  const base = option.defaultColor ?? '#e2e8f0'
  const accent = option.accentColor ?? '#64748b'
  const kind = option.previewKind

  return (
    <View className="h-10 w-10 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
      <Svg width={40} height={40} viewBox="0 0 40 40" fill="none">
        <Rect x={1} y={1} width={38} height={38} rx={3} fill={base} />
        {kind === 'dashed' ? (
          <Rect x={4.5} y={4.5} width={31} height={31} stroke={accent} strokeWidth={1.5} strokeDasharray="3 2" />
        ) : null}
        {kind === 'double' ? (
          <>
            <Rect x={4} y={4} width={32} height={32} stroke={accent} strokeWidth={1} />
            <Rect x={6.5} y={6.5} width={27} height={27} stroke={accent} strokeWidth={1} />
          </>
        ) : null}
        {kind === 'corners' ? (
          <Path d="M5 13V5h8M27 5h8v8M35 27v8h-8M13 35H5v-8" stroke={base === '#ffffff' ? '#64748b' : accent} strokeWidth={2.2} />
        ) : null}
        {kind === 'ornate' ? (
          <>
            <Rect x={4.5} y={4.5} width={31} height={31} stroke={accent} strokeWidth={1} />
            <Rect x={3} y={3} width={6} height={6} stroke={accent} strokeWidth={1.2} />
            <Rect x={31} y={3} width={6} height={6} stroke={accent} strokeWidth={1.2} />
            <Rect x={3} y={31} width={6} height={6} stroke={accent} strokeWidth={1.2} />
            <Rect x={31} y={31} width={6} height={6} stroke={accent} strokeWidth={1.2} />
          </>
        ) : null}
        {kind === 'film' ? (
          <>
            <Rect x={1} y={1} width={38} height={38} fill="#18181b" />
            <Path d="M5 5h3M11 5h3M17 5h3M23 5h3M29 5h3M5 35h3M11 35h3M17 35h3M23 35h3M29 35h3" stroke={base} strokeWidth={2.2} />
          </>
        ) : null}
        {kind === 'wood' ? (
          <>
            <Line x1={2} y1={2} x2={9} y2={9} stroke={accent} strokeWidth={1} opacity={0.6} />
            <Line x1={38} y1={2} x2={31} y2={9} stroke={accent} strokeWidth={1} opacity={0.6} />
          </>
        ) : null}
        {kind === 'dots' || kind === 'hearts' ? (
          <>
            <Circle cx={6} cy={6} r={1.6} fill={accent} />
            <Circle cx={20} cy={5.5} r={1.6} fill={accent} />
            <Circle cx={34} cy={6} r={1.6} fill={accent} />
            <Circle cx={6} cy={34} r={1.6} fill={accent} />
            <Circle cx={20} cy={34.5} r={1.6} fill={accent} />
            <Circle cx={34} cy={34} r={1.6} fill={accent} />
          </>
        ) : null}
        {kind === 'scallop' ? (
          <Rect x={6.5} y={6.5} width={27} height={27} rx={5} stroke={accent} strokeWidth={2} strokeDasharray="2.5 2" />
        ) : null}
        {kind === 'checker' ? (
          <>
            <Rect x={2} y={2} width={6} height={6} fill={accent} />
            <Rect x={14} y={2} width={6} height={6} fill={accent} />
            <Rect x={26} y={2} width={6} height={6} fill={accent} />
            <Rect x={8} y={32} width={6} height={6} fill={accent} />
          </>
        ) : null}
        {kind === 'stripe' ? (
          <>
            <Line x1={2} y1={10} x2={10} y2={2} stroke={accent} strokeWidth={3} />
            <Line x1={2} y1={22} x2={22} y2={2} stroke={accent} strokeWidth={3} />
            <Line x1={18} y1={38} x2={38} y2={18} stroke={accent} strokeWidth={3} />
          </>
        ) : null}
        {kind === 'gradient' || kind === 'bevel' ? (
          <Rect x={4} y={4} width={32} height={32} rx={2} stroke={accent} strokeWidth={2} />
        ) : null}
        {kind === 'polaroid' ? (
          <Rect x={7} y={6} width={26} height={21} rx={1} fill="#334155" />
        ) : kind === 'oval' ? (
          <Rect x={8} y={7} width={24} height={26} rx={12} fill="#334155" />
        ) : kind === 'shadow' ? (
          <>
            <Rect x={10} y={10} width={23} height={23} rx={1} fill="rgba(15,23,42,0.35)" />
            <Rect x={8} y={8} width={23} height={23} rx={1} fill="#64748b" />
          </>
        ) : (
          <Rect x={8} y={8} width={24} height={24} rx={1} fill="#334155" />
        )}
      </Svg>
    </View>
  )
}

export function FramesPanel() {
  const image = useEditorStore((s) => s.image)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const setFrame = useEditorStore((s) => s.setFrame)
  const resetFrame = useEditorStore((s) => s.resetFrame)
  const commitState = useEditorStore((s) => s.commitState)
  const [section, setSection] = useState<FrameGroupSection>('Classic')
  const [selectedCategory, setSelectedCategory] = useState(FRAME_CATEGORIES[0].id)
  const [applying, setApplying] = useState(false)

  const sectionCategories = FRAME_CATEGORIES.filter((c) => c.section === section)
  const currentCategory =
    FRAME_CATEGORIES.find((c) => c.id === selectedCategory) ?? sectionCategories[0]

  const isPolaroid = frame.style.startsWith('polaroid')
  const isShadow = frame.style === 'shadow'

  const handleApplyFrame = async () => {
    if (!image || applying || frame.style === 'none') return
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
      <View className="mb-2 flex-row items-center justify-between">
        <View className="flex-row rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800">
          {(['Classic', 'Stylish'] as FrameGroupSection[]).map((sec) => {
            const active = section === sec
            return (
              <Pressable
                key={sec}
                onPress={() => {
                  setSection(sec)
                  const first = FRAME_CATEGORIES.find((c) => c.section === sec)
                  if (first) setSelectedCategory(first.id)
                }}
                className={`rounded-lg px-3 py-1 ${active ? 'bg-white dark:bg-slate-900' : ''}`}
              >
                <Text
                  className={`text-[11px] font-bold ${
                    active ? 'text-brand-700 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {sec}
                </Text>
              </Pressable>
            )
          })}
        </View>

        <View className="flex-row items-center gap-1.5">
          {frame.style !== 'none' ? (
            <Pressable
              onPress={() => void handleApplyFrame()}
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
            onPress={resetFrame}
            className="flex-row items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 dark:border-slate-700"
          >
            <RotateCcw size={12} color="#64748b" />
            <Text className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              None
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2.5">
        <View className="flex-row gap-1.5">
          {sectionCategories.map((cat) => {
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
                    innerColor: opt.accentColor ?? frame.innerColor,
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
                  className={`mt-1 max-w-[64px] text-[10px] font-bold ${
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
                label="Outer Size"
                value={frame.outerSize}
                min={0}
                max={100}
                defaultValue={15}
                onChange={(v) => setFrame({ outerSize: v })}
              />
              <RangeSlider
                label="Inner Size"
                value={frame.innerSize}
                min={0}
                max={100}
                defaultValue={10}
                onChange={(v) => setFrame({ innerSize: v })}
              />
              <RangeSlider
                label="Caption Size"
                value={frame.captionSize}
                min={0}
                max={240}
                defaultValue={120}
                onChange={(v) => setFrame({ captionSize: v })}
              />
              <RangeSlider
                label="Corner Radius"
                value={frame.polaroidRadius}
                min={0}
                max={100}
                defaultValue={0}
                onChange={(v) => setFrame({ polaroidRadius: v })}
              />
              <ColorPickerGrid
                label="Outer Color"
                value={frame.color}
                colors={POLAROID_PALETTE}
                onChange={(color) => setFrame({ color })}
              />
              <ColorPickerGrid
                label="Inner Color"
                value={frame.innerColor}
                colors={POLAROID_PALETTE}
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
                colors={SHADOW_PALETTE}
                onChange={(shadowColor) => setFrame({ shadowColor })}
              />
              <ColorPickerGrid
                label="Background Color"
                value={frame.color}
                colors={SHADOW_PALETTE}
                onChange={(color) => setFrame({ color })}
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
              <ColorPickerGrid
                label="Frame Color"
                value={frame.color}
                onChange={(color) => setFrame({ color })}
              />
            </>
          )}
        </ScrollView>
      ) : null}
    </View>
  )
}
