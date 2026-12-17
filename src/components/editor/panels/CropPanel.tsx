import { FlipType, manipulateAsync, SaveFormat } from 'expo-image-manipulator'
import {
  ArrowLeftRight,
  Check,
  FlipHorizontal2,
  FlipVertical2,
  Lock,
  Monitor,
  RotateCcw,
  RotateCw,
  Smartphone,
  Unlock,
  X,
} from 'lucide-react-native'
import React, { useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import {
  CROP_ASPECT_PRESETS,
  CROP_SHAPE_OPTIONS,
  SOCIAL_CROP_PRESETS,
  computeCenteredCropRegion,
  getCropShapeSvgPath,
  isRectangularCropShape,
} from '@/lib/cropShapes'
import { cropImageByShapeSkia } from '@/lib/imageProcessing/exportSkia'
import { useEditorStore } from '@/store/editorStore'
import type { CropShapeType } from '@/types/editor'
import { RangeSlider } from '../ui/RangeSlider'

function CropShapeIcon({ shape, active }: { shape: CropShapeType; active: boolean }) {
  const color = active ? '#02806a' : '#64748b'
  if (shape === 'freeform') {
    return (
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
        <Path
          d="M6 3v15h15"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M3 6h15v15"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="3 2.5"
        />
      </Svg>
    )
  }
  const d = getCropShapeSvgPath(
    shape,
    3,
    shape === 'ellipse' ? 5.5 : 3,
    18,
    shape === 'ellipse' ? 13 : 18,
    22,
  )
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d={d} stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  )
}

export function CropPanel() {
  const image = useEditorStore((s) => s.image)
  const texts = useEditorStore((s) => s.texts)
  const textGraphics = useEditorStore((s) => s.textGraphics)
  const shapes = useEditorStore((s) => s.shapes)
  const adjustments = useEditorStore((s) => s.adjustments)
  const isCropping = useEditorStore((s) => s.isCropping)
  const cropShape = useEditorStore((s) => s.cropShape)
  const cropAspect = useEditorStore((s) => s.cropAspect)
  const cropCornerRadius = useEditorStore((s) => s.cropCornerRadius)
  const cropRegion = useEditorStore((s) => s.cropRegion)
  const cropTargetSize = useEditorStore((s) => s.cropTargetSize)

  const setAdjustments = useEditorStore((s) => s.setAdjustments)
  const setIsCropping = useEditorStore((s) => s.setIsCropping)
  const setCropShape = useEditorStore((s) => s.setCropShape)
  const setCropAspect = useEditorStore((s) => s.setCropAspect)
  const setCropCornerRadius = useEditorStore((s) => s.setCropCornerRadius)
  const setCropRegion = useEditorStore((s) => s.setCropRegion)
  const setCropTargetSize = useEditorStore((s) => s.setCropTargetSize)
  const commitState = useEditorStore((s) => s.commitState)

  const [busy, setBusy] = useState(false)
  const [resizeWInput, setResizeWInput] = useState<string | null>(null)
  const [resizeHInput, setResizeHInput] = useState<string | null>(null)
  const [lockRatio, setLockRatio] = useState(true)

  const resizeW = resizeWInput ?? (image ? String(image.width) : '')
  const resizeH = resizeHInput ?? (image ? String(image.height) : '')

  if (!image) {
    return (
      <View className="items-center py-6">
        <Text className="text-xs text-slate-400">Upload an image to crop & transform.</Text>
      </View>
    )
  }

  const runTransform = async (actions: Parameters<typeof manipulateAsync>[1]) => {
    if (busy) return
    setBusy(true)
    try {
      const res = await manipulateAsync(image.src, actions, {
        compress: 1,
        format: SaveFormat.PNG,
      })
      commitState({
        image: { src: res.uri, width: res.width, height: res.height },
      })
    } finally {
      setBusy(false)
    }
  }

  const startCropWithAspect = (aspect: number | null) => {
    setCropTargetSize(null)
    setCropAspect(aspect)
    setIsCropping(true)
    setCropRegion(computeCenteredCropRegion(image.width, image.height, aspect, null))
  }

  const applyCrop = async () => {
    if (busy || !cropRegion) return
    setBusy(true)
    try {
      if (!isRectangularCropShape(cropShape)) {
        const masked = await cropImageByShapeSkia(
          image,
          cropRegion,
          cropShape,
          cropCornerRadius,
          cropTargetSize,
        )
        if (masked) {
          const scaleX = masked.width / Math.max(1, cropRegion.width)
          const scaleY = masked.height / Math.max(1, cropRegion.height)
          setIsCropping(false)
          commitState({
            image: masked,
            texts: texts.map((t) => ({
              ...t,
              x: (t.x - cropRegion.x) * scaleX,
              y: (t.y - cropRegion.y) * scaleY,
              width: t.width * scaleX,
              fontSize: Math.max(8, Math.round(t.fontSize * scaleY)),
            })),
            textGraphics: textGraphics.map((g) => ({
              ...g,
              x: (g.x - cropRegion.x) * scaleX,
              y: (g.y - cropRegion.y) * scaleY,
              width: Math.max(20, g.width * scaleX),
              height: Math.max(20, g.height * scaleY),
            })),
            shapes: shapes.map((sh) => ({
              ...sh,
              x: (sh.x - cropRegion.x) * scaleX,
              y: (sh.y - cropRegion.y) * scaleY,
              width: Math.max(10, sh.width * scaleX),
              height: Math.max(10, sh.height * scaleY),
            })),
          })
          return
        }
      }

      const originX = Math.max(0, Math.min(image.width - 1, Math.round(cropRegion.x)))
      const originY = Math.max(0, Math.min(image.height - 1, Math.round(cropRegion.y)))
      const width = Math.max(1, Math.min(image.width - originX, Math.round(cropRegion.width)))
      const height = Math.max(1, Math.min(image.height - originY, Math.round(cropRegion.height)))

      const actions: Parameters<typeof manipulateAsync>[1] = [
        { crop: { originX, originY, width, height } },
      ]
      if (cropTargetSize) {
        actions.push({
          resize: { width: cropTargetSize.width, height: cropTargetSize.height },
        })
      }
      const res = await manipulateAsync(image.src, actions, {
        compress: 1,
        format: SaveFormat.PNG,
      })
      const scaleX = res.width / Math.max(1, cropRegion.width)
      const scaleY = res.height / Math.max(1, cropRegion.height)
      setIsCropping(false)
      commitState({
        image: { src: res.uri, width: res.width, height: res.height },
        texts: texts.map((t) => ({
          ...t,
          x: (t.x - cropRegion.x) * scaleX,
          y: (t.y - cropRegion.y) * scaleY,
          width: t.width * scaleX,
          fontSize: Math.max(8, Math.round(t.fontSize * scaleY)),
        })),
        textGraphics: textGraphics.map((g) => ({
          ...g,
          x: (g.x - cropRegion.x) * scaleX,
          y: (g.y - cropRegion.y) * scaleY,
          width: Math.max(20, g.width * scaleX),
          height: Math.max(20, g.height * scaleY),
        })),
        shapes: shapes.map((sh) => ({
          ...sh,
          x: (sh.x - cropRegion.x) * scaleX,
          y: (sh.y - cropRegion.y) * scaleY,
          width: Math.max(10, sh.width * scaleX),
          height: Math.max(10, sh.height * scaleY),
        })),
      })
    } finally {
      setBusy(false)
    }
  }

  const handleWidthChange = (text: string) => {
    setResizeWInput(text)
    const num = parseInt(text, 10)
    if (lockRatio && !Number.isNaN(num) && num > 0 && image.width > 0) {
      setResizeHInput(String(Math.max(1, Math.round((num * image.height) / image.width))))
    }
  }

  const handleHeightChange = (text: string) => {
    setResizeHInput(text)
    const num = parseInt(text, 10)
    if (lockRatio && !Number.isNaN(num) && num > 0 && image.height > 0) {
      setResizeWInput(String(Math.max(1, Math.round((num * image.width) / image.height))))
    }
  }

  const handleSwapDimensions = () => {
    setResizeWInput(resizeH)
    setResizeHInput(resizeW)
  }

  const handleApplyResize = async () => {
    const w = Math.max(16, Math.min(4096, parseInt(resizeW, 10) || image.width))
    const h = Math.max(16, Math.min(4096, parseInt(resizeH, 10) || image.height))
    if (w === image.width && h === image.height || busy) return
    setBusy(true)
    try {
      const res = await manipulateAsync(image.src, [{ resize: { width: w, height: h } }], {
        compress: 1,
        format: SaveFormat.PNG,
      })
      const scaleX = res.width / Math.max(1, image.width)
      const scaleY = res.height / Math.max(1, image.height)
      commitState({
        image: { src: res.uri, width: res.width, height: res.height },
        texts: texts.map((t) => ({
          ...t,
          x: t.x * scaleX,
          y: t.y * scaleY,
          width: t.width * scaleX,
          fontSize: Math.max(8, Math.round(t.fontSize * scaleY)),
        })),
        textGraphics: textGraphics.map((g) => ({
          ...g,
          x: g.x * scaleX,
          y: g.y * scaleY,
          width: Math.max(20, g.width * scaleX),
          height: Math.max(20, g.height * scaleY),
        })),
        shapes: shapes.map((s) => ({
          ...s,
          x: s.x * scaleX,
          y: s.y * scaleY,
          width: Math.max(10, s.width * scaleX),
          height: Math.max(10, s.height * scaleY),
        })),
      })
      setResizeWInput(null)
      setResizeHInput(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} className="max-h-64">
      {/* Quick Rotate & Flip */}
      <View className="mb-3 flex-row items-center justify-between gap-2">
        <Pressable
          onPress={() => void runTransform([{ rotate: -90 }])}
          disabled={busy}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2.5 dark:border-slate-700 dark:bg-slate-800"
        >
          <RotateCcw size={15} color="#08a88d" />
          <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">-90°</Text>
        </Pressable>
        <Pressable
          onPress={() => void runTransform([{ rotate: 90 }])}
          disabled={busy}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2.5 dark:border-slate-700 dark:bg-slate-800"
        >
          <RotateCw size={15} color="#08a88d" />
          <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">+90°</Text>
        </Pressable>
        <Pressable
          onPress={() => void runTransform([{ flip: FlipType.Horizontal }])}
          disabled={busy}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2.5 dark:border-slate-700 dark:bg-slate-800"
        >
          <FlipHorizontal2 size={15} color="#08a88d" />
          <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">Flip H</Text>
        </Pressable>
        <Pressable
          onPress={() => void runTransform([{ flip: FlipType.Vertical }])}
          disabled={busy}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2.5 dark:border-slate-700 dark:bg-slate-800"
        >
          <FlipVertical2 size={15} color="#08a88d" />
          <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">Flip V</Text>
        </Pressable>
      </View>

      {busy ? <ActivityIndicator size="small" color="#08a88d" className="my-2" /> : null}

      <RangeSlider
        label="Straighten"
        value={adjustments.straighten}
        min={-45}
        max={45}
        defaultValue={0}
        unit="°"
        onChange={(v) => setAdjustments({ straighten: v })}
      />

      {/* Crop Apply / Cancel Bar */}
      {isCropping ? (
        <View className="mb-3 flex-row gap-2">
          <Pressable
            onPress={() => void applyCrop()}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5"
          >
            <Check size={15} color="#ffffff" />
            <Text className="text-xs font-bold text-white">Apply Crop</Text>
          </Pressable>
          <Pressable
            onPress={() => setIsCropping(false)}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2.5 dark:border-slate-700 dark:bg-slate-800"
          >
            <X size={15} color="#64748b" />
            <Text className="text-xs font-bold text-slate-600 dark:text-slate-300">Cancel</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Aspect Ratios */}
      <Text className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
        Aspect Ratio
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
        <View className="flex-row gap-1.5">
          {CROP_ASPECT_PRESETS.map((preset) => {
            const active = isCropping && cropAspect === preset.ratio && !cropTargetSize
            return (
              <Pressable
                key={preset.id}
                onPress={() => startCropWithAspect(preset.ratio)}
                className={`rounded-xl border px-3 py-1.5 ${
                  active
                    ? 'border-brand-600 bg-brand-600'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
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

      {/* Crop Shapes with SVG Icons */}
      <Text className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
        Crop Shape
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
        <View className="flex-row gap-1.5">
          {CROP_SHAPE_OPTIONS.map((opt) => {
            const active = cropShape === opt.id
            return (
              <Pressable
                key={opt.id}
                onPress={() => {
                  setCropShape(opt.id)
                  setIsCropping(true)
                  if (!cropRegion) {
                    setCropRegion(
                      computeCenteredCropRegion(image.width, image.height, cropAspect, cropTargetSize),
                    )
                  }
                }}
                className={`flex-row items-center gap-1.5 rounded-xl border px-2.5 py-1.5 ${
                  active
                    ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/20'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <CropShapeIcon shape={opt.id} active={active} />
                <Text
                  className={`text-xs font-semibold ${
                    active
                      ? 'text-brand-700 dark:text-brand-300'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </ScrollView>

      {cropShape === 'rounded-rectangle' ? (
        <RangeSlider
          label="Corner Radius"
          value={cropCornerRadius}
          min={0}
          max={80}
          defaultValue={16}
          onChange={setCropCornerRadius}
        />
      ) : null}

      {/* Custom Pixel Resize */}
      <Text className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
        Resize (px)
      </Text>
      <View className="mb-3 flex-row items-center gap-2">
        <TextInput
          value={resizeW}
          onChangeText={handleWidthChange}
          keyboardType="number-pad"
          placeholder="W"
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs font-bold text-ink dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        <Pressable
          onPress={handleSwapDimensions}
          className="h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
        >
          <ArrowLeftRight size={14} color="#64748b" />
        </Pressable>
        <TextInput
          value={resizeH}
          onChangeText={handleHeightChange}
          keyboardType="number-pad"
          placeholder="H"
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs font-bold text-ink dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        <Pressable
          onPress={() => setLockRatio((v) => !v)}
          className={`h-9 w-9 items-center justify-center rounded-xl border ${
            lockRatio
              ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/20'
              : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
          }`}
        >
          {lockRatio ? (
            <Lock size={14} color="#08a88d" />
          ) : (
            <Unlock size={14} color="#64748b" />
          )}
        </Pressable>
        <Pressable
          onPress={() => void handleApplyResize()}
          disabled={busy}
          className="rounded-xl bg-brand-600 px-3 py-2.5 active:opacity-85"
        >
          <Text className="text-xs font-bold text-white">Apply</Text>
        </Pressable>
      </View>

      {/* Social Media Presets */}
      <Text className="mb-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
        Social & Wallpaper Sizes
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
        <View className="flex-row gap-1.5">
          {SOCIAL_CROP_PRESETS.map((preset) => {
            const active = cropTargetSize?.id === preset.id
            return (
              <Pressable
                key={preset.id}
                onPress={() => {
                  setCropTargetSize(preset)
                  setIsCropping(true)
                  setCropRegion(
                    computeCenteredCropRegion(image.width, image.height, null, preset),
                  )
                }}
                className={`flex-row items-center gap-1.5 rounded-xl border px-3 py-1.5 ${
                  active
                    ? 'border-brand-600 bg-brand-600'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                {preset.id === 'mobile-wallpaper' ? (
                  <Smartphone size={12} color={active ? '#ffffff' : '#64748b'} />
                ) : (
                  <Monitor size={12} color={active ? '#ffffff' : '#08a88d'} />
                )}
                <Text
                  className={`text-[11px] font-semibold ${
                    active ? 'text-white' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {preset.label} ({preset.width}×{preset.height})
                </Text>
              </Pressable>
            )
          })}
        </View>
      </ScrollView>
    </ScrollView>
  )
}
