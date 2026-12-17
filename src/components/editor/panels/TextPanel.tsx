import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Plus,
  Trash2,
  Underline,
} from 'lucide-react-native'
import React, { useRef } from 'react'
import { Platform, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native'
import { useEditorStore } from '@/store/editorStore'
import { DEFAULT_TEXT_SHADOW } from '@/types/editor'
import { ColorPickerGrid } from '../ui/ColorPickerGrid'
import { RangeSlider } from '../ui/RangeSlider'

const FONT_FAMILIES = [
  { label: 'Sans', value: Platform.select({ ios: 'Helvetica', default: 'sans-serif' }) ?? 'sans-serif' },
  { label: 'Serif', value: Platform.select({ ios: 'Georgia', default: 'serif' }) ?? 'serif' },
  { label: 'Mono', value: Platform.select({ ios: 'Courier', default: 'monospace' }) ?? 'monospace' },
]

export function TextPanel() {
  const image = useEditorStore((s) => s.image)
  const texts = useEditorStore((s) => s.texts)
  const selectedId = useEditorStore((s) => s.selectedId)
  const setSelectedId = useEditorStore((s) => s.setSelectedId)
  const addText = useEditorStore((s) => s.addText)
  const updateText = useEditorStore((s) => s.updateText)
  const deleteSelected = useEditorStore((s) => s.deleteSelected)
  const idSeqRef = useRef(0)

  const selectedText = texts.find((t) => t.id === selectedId) ?? texts[texts.length - 1] ?? null

  const handleAddText = () => {
    idSeqRef.current += 1
    const cx = image ? Math.round(image.width * 0.25) : 60
    const cy = image ? Math.round(image.height * 0.45) : 120
    addText({
      id: `text-${idSeqRef.current}`,
      x: cx,
      y: cy,
      width: image ? Math.round(image.width * 0.5) : 220,
      rotation: 0,
      text: 'PIXORA Studio',
      fontSize: image ? Math.max(24, Math.round(image.width * 0.06)) : 32,
      fontFamily: FONT_FAMILIES[0].value,
      fontWeight: 'bold',
      fontStyle: 'normal',
      underline: false,
      textAlign: 'center',
      fill: '#ffffff',
      opacity: 100,
      shadow: { ...DEFAULT_TEXT_SHADOW, enabled: true },
    })
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} className="max-h-60">
      <View className="mb-3 flex-row items-center gap-2">
        <Pressable
          onPress={handleAddText}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 active:opacity-85"
        >
          <Plus size={16} color="#ffffff" />
          <Text className="text-xs font-bold text-white">Add Text Layer</Text>
        </Pressable>

        {selectedText ? (
          <Pressable
            onPress={() => deleteSelected(selectedText.id)}
            className="h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/40"
          >
            <Trash2 size={16} color="#e11d48" />
          </Pressable>
        ) : null}
      </View>

      {texts.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2.5">
          <View className="flex-row gap-1.5">
            {texts.map((item) => {
              const active = item.id === selectedText?.id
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
                    numberOfLines={1}
                    className={`max-w-[100px] text-xs font-semibold ${
                      active
                        ? 'text-brand-700 dark:text-brand-300'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {item.text || 'Text'}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </ScrollView>
      ) : null}

      {selectedText ? (
        <View>
          <TextInput
            value={selectedText.text}
            onChangeText={(txt) => updateText(selectedText.id, { text: txt }, false)}
            placeholder="Enter text..."
            placeholderTextColor="#94a3b8"
            className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-ink dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />

          {/* Font Family */}
          <View className="mb-3 flex-row gap-1.5">
            {FONT_FAMILIES.map((f) => {
              const active = selectedText.fontFamily === f.value
              return (
                <Pressable
                  key={f.label}
                  onPress={() => updateText(selectedText.id, { fontFamily: f.value })}
                  className={`flex-1 items-center rounded-xl border py-1.5 ${
                    active
                      ? 'border-brand-600 bg-brand-600'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>

          <View className="mb-3 flex-row items-center justify-between gap-2">
            <View className="flex-row gap-1.5">
              <Pressable
                onPress={() =>
                  updateText(selectedText.id, {
                    fontWeight: selectedText.fontWeight === 'bold' ? 'normal' : 'bold',
                  })
                }
                className={`h-9 w-9 items-center justify-center rounded-xl border ${
                  selectedText.fontWeight === 'bold'
                    ? 'border-brand-600 bg-brand-600'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <Bold size={15} color={selectedText.fontWeight === 'bold' ? '#ffffff' : '#64748b'} />
              </Pressable>

              <Pressable
                onPress={() =>
                  updateText(selectedText.id, {
                    fontStyle: selectedText.fontStyle === 'italic' ? 'normal' : 'italic',
                  })
                }
                className={`h-9 w-9 items-center justify-center rounded-xl border ${
                  selectedText.fontStyle === 'italic'
                    ? 'border-brand-600 bg-brand-600'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <Italic
                  size={15}
                  color={selectedText.fontStyle === 'italic' ? '#ffffff' : '#64748b'}
                />
              </Pressable>

              <Pressable
                onPress={() =>
                  updateText(selectedText.id, { underline: !selectedText.underline })
                }
                className={`h-9 w-9 items-center justify-center rounded-xl border ${
                  selectedText.underline
                    ? 'border-brand-600 bg-brand-600'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <Underline size={15} color={selectedText.underline ? '#ffffff' : '#64748b'} />
              </Pressable>
            </View>

            <View className="flex-row gap-1.5">
              {(['left', 'center', 'right'] as const).map((align) => {
                const Icon =
                  align === 'left' ? AlignLeft : align === 'center' ? AlignCenter : AlignRight
                const active = selectedText.textAlign === align
                return (
                  <Pressable
                    key={align}
                    onPress={() => updateText(selectedText.id, { textAlign: align })}
                    className={`h-9 w-9 items-center justify-center rounded-xl border ${
                      active
                        ? 'border-brand-600 bg-brand-600'
                        : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                    }`}
                  >
                    <Icon size={15} color={active ? '#ffffff' : '#64748b'} />
                  </Pressable>
                )
              })}
            </View>
          </View>

          <RangeSlider
            label="Font Size"
            value={selectedText.fontSize}
            min={12}
            max={160}
            defaultValue={36}
            unit="px"
            onChange={(v) => updateText(selectedText.id, { fontSize: v }, false)}
          />

          <RangeSlider
            label="Rotation"
            value={selectedText.rotation}
            min={-180}
            max={180}
            defaultValue={0}
            unit="°"
            onChange={(v) => updateText(selectedText.id, { rotation: v }, false)}
          />

          <RangeSlider
            label="Opacity"
            value={selectedText.opacity}
            min={10}
            max={100}
            defaultValue={100}
            unit="%"
            onChange={(v) => updateText(selectedText.id, { opacity: v }, false)}
          />

          <ColorPickerGrid
            label="Text Color"
            value={selectedText.fill}
            onChange={(fill) => updateText(selectedText.id, { fill })}
          />

          <View className="flex-row items-center justify-between py-1">
            <Text className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Drop Shadow
            </Text>
            <Switch
              value={selectedText.shadow.enabled}
              onValueChange={(enabled) =>
                updateText(selectedText.id, { shadow: { ...selectedText.shadow, enabled } })
              }
              trackColor={{ false: '#cbd5e1', true: '#08a88d' }}
            />
          </View>

          {selectedText.shadow.enabled ? (
            <View className="mt-1">
              <RangeSlider
                label="Shadow Blur"
                value={selectedText.shadow.blur}
                min={0}
                max={24}
                defaultValue={6}
                unit="px"
                onChange={(blur) =>
                  updateText(selectedText.id, { shadow: { ...selectedText.shadow, blur } }, false)
                }
              />
              <ColorPickerGrid
                label="Shadow Color"
                value={selectedText.shadow.color}
                onChange={(color) =>
                  updateText(selectedText.id, { shadow: { ...selectedText.shadow, color } })
                }
              />
            </View>
          ) : null}
        </View>
      ) : (
        <Text className="py-3 text-center text-xs text-slate-400">
          Tap &ldquo;Add Text Layer&rdquo; to place text on your photo.
        </Text>
      )}
    </ScrollView>
  )
}
