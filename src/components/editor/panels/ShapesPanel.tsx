import { Trash2 } from 'lucide-react-native'
import React, { useRef } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { getShapeSvgPath, shapeOptions } from '@/lib/shapes'
import { useEditorStore } from '@/store/editorStore'
import type { ShapeType, StrokeStyle } from '@/types/editor'
import { ColorPickerGrid } from '../ui/ColorPickerGrid'
import { RangeSlider } from '../ui/RangeSlider'

export function ShapesPanel() {
  const image = useEditorStore((s) => s.image)
  const shapes = useEditorStore((s) => s.shapes)
  const selectedId = useEditorStore((s) => s.selectedId)
  const setSelectedId = useEditorStore((s) => s.setSelectedId)
  const addShape = useEditorStore((s) => s.addShape)
  const updateShape = useEditorStore((s) => s.updateShape)
  const deleteSelected = useEditorStore((s) => s.deleteSelected)
  const idSeqRef = useRef(0)

  const selectedShape =
    shapes.find((s) => s.id === selectedId) ?? shapes[shapes.length - 1] ?? null

  const maxDim = image ? Math.max(image.width, image.height) : 800

  const handleAddShape = (type: ShapeType) => {
    idSeqRef.current += 1
    const size = image ? Math.max(80, Math.round(Math.min(image.width, image.height) * 0.25)) : 120
    const x = image ? Math.round((image.width - size) / 2) : 80
    const y = image ? Math.round((image.height - size) / 2) : 80
    addShape({
      id: `shape-${idSeqRef.current}`,
      type,
      x,
      y,
      width: size,
      height: type === 'line' ? 12 : size,
      rotation: 0,
      fill: type === 'line' ? 'transparent' : '#08a88d',
      stroke: '#ffffff',
      strokeWidth: 3,
      strokeStyle: 'solid',
    })
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} className="max-h-60">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
        <View className="flex-row gap-2">
          {shapeOptions.map((opt) => {
            const path = getShapeSvgPath(opt.id, 24, 24, 2, 2)
            return (
              <Pressable
                key={opt.id}
                onPress={() => handleAddShape(opt.id)}
                className="items-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 active:opacity-80 dark:border-slate-700 dark:bg-slate-800"
              >
                <Svg width={28} height={28} viewBox="0 0 28 28">
                  <Path
                    d={path}
                    fill={opt.id === 'line' ? 'none' : '#08a88d'}
                    stroke="#02806a"
                    strokeWidth={1.6}
                  />
                </Svg>
                <Text className="mt-1 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                  {opt.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </ScrollView>

      {shapes.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2.5">
          <View className="flex-row gap-1.5">
            {shapes.map((item, idx) => {
              const active = item.id === selectedShape?.id
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedId(item.id)}
                  className={`rounded-xl border px-3 py-1.5 ${
                    active
                      ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/20'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold capitalize ${
                      active
                        ? 'text-brand-700 dark:text-brand-300'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}. {item.type.replace('-', ' ')}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </ScrollView>
      ) : null}

      {selectedShape ? (
        <View>
          <View className="mb-2 flex-row items-center justify-between">
            <Text className="text-xs font-bold capitalize text-ink dark:text-white">
              Selected: {selectedShape.type.replace('-', ' ')}
            </Text>
            <Pressable
              onPress={() => deleteSelected(selectedShape.id)}
              className="flex-row items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 dark:bg-rose-950/40"
            >
              <Trash2 size={13} color="#e11d48" />
              <Text className="text-[11px] font-bold text-rose-600">Delete</Text>
            </Pressable>
          </View>

          <RangeSlider
            label="Width"
            value={selectedShape.width}
            min={20}
            max={maxDim}
            unit="px"
            onChange={(width) => updateShape(selectedShape.id, { width }, false)}
          />
          <RangeSlider
            label="Height"
            value={selectedShape.height}
            min={10}
            max={maxDim}
            unit="px"
            onChange={(height) => updateShape(selectedShape.id, { height }, false)}
          />
          <RangeSlider
            label="Rotation"
            value={selectedShape.rotation}
            min={-180}
            max={180}
            defaultValue={0}
            unit="°"
            onChange={(rotation) => updateShape(selectedShape.id, { rotation }, false)}
          />

          <ColorPickerGrid
            label="Fill Color"
            value={selectedShape.fill}
            allowTransparent
            onChange={(fill) => updateShape(selectedShape.id, { fill })}
          />

          <ColorPickerGrid
            label="Stroke Color"
            value={selectedShape.stroke}
            allowTransparent
            onChange={(stroke) => updateShape(selectedShape.id, { stroke })}
          />

          <RangeSlider
            label="Stroke Width"
            value={selectedShape.strokeWidth}
            min={0}
            max={20}
            defaultValue={3}
            unit="px"
            onChange={(v) => updateShape(selectedShape.id, { strokeWidth: v }, false)}
          />

          <View className="flex-row gap-2">
            {(['solid', 'dashed', 'dotted'] as StrokeStyle[]).map((style) => {
              const active = selectedShape.strokeStyle === style
              return (
                <Pressable
                  key={style}
                  onPress={() => updateShape(selectedShape.id, { strokeStyle: style })}
                  className={`flex-1 items-center rounded-xl border py-2 ${
                    active
                      ? 'border-brand-600 bg-brand-600'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold capitalize ${
                      active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {style}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      ) : (
        <Text className="py-2 text-center text-xs text-slate-400">
          Tap any shape above to add it to your canvas.
        </Text>
      )}
    </ScrollView>
  )
}
