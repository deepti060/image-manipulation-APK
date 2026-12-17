import { Canvas, ImageSVG, Skia } from '@shopify/react-native-skia'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronRight,
  Italic,
  Layers,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Type,
  Underline,
  X,
} from 'lucide-react-native'
import React, { useMemo, useRef, useState } from 'react'
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native'
import { parseSvgTemplateForCanvas } from '@/lib/svgTextTemplateParser'
import { TEXT_TEMPLATE_SVG_XML } from '@/lib/textTemplateSvgXml'
import {
  FONT_FAMILIES,
  TEXT_TEMPLATE_CATEGORIES,
  type FontFamilyOption,
  type TextTemplateItem,
} from '@/lib/textTemplates'
import { useEditorStore } from '@/store/editorStore'
import type { TextTemplateCategoryId } from '@/types/editor'
import { ColorPickerGrid } from '../ui/ColorPickerGrid'
import { RangeSlider } from '../ui/RangeSlider'

const FONT_GROUPS: FontFamilyOption['category'][] = ['Sans', 'Serif', 'Display', 'Script', 'Mono']

function TemplatePreview({ item }: { item: TextTemplateItem }) {
  const skSvg = useMemo(() => {
    const xml = TEXT_TEMPLATE_SVG_XML[item.src]
    return xml ? Skia.SVG.MakeFromString(xml) : null
  }, [item.src])

  return (
    <View
      className={`h-16 w-full items-center justify-center overflow-hidden rounded-xl border p-1 ${
        item.cardTone === 'dark'
          ? 'border-slate-700 bg-[#1e222e]'
          : 'border-slate-200 bg-slate-100'
      }`}
    >
      {skSvg ? (
        <Canvas style={{ width: 84, height: 54 }}>
          <ImageSVG svg={skSvg} x={0} y={0} width={84} height={54} />
        </Canvas>
      ) : (
        <Text className="text-[10px] font-semibold text-slate-500">{item.label}</Text>
      )}
    </View>
  )
}

export function TextPanel() {
  const image = useEditorStore((s) => s.image)
  const texts = useEditorStore((s) => s.texts)
  const textGraphics = useEditorStore((s) => s.textGraphics)
  const textDraft = useEditorStore((s) => s.textDraft)
  const selectedId = useEditorStore((s) => s.selectedId)
  const setSelectedId = useEditorStore((s) => s.setSelectedId)
  const addText = useEditorStore((s) => s.addText)
  const updateText = useEditorStore((s) => s.updateText)
  const updateTextGraphic = useEditorStore((s) => s.updateTextGraphic)
  const addTextTemplate = useEditorStore((s) => s.addTextTemplate)
  const setTextDraft = useEditorStore((s) => s.setTextDraft)
  const deleteSelected = useEditorStore((s) => s.deleteSelected)

  const [viewMode, setViewMode] = useState<'templates' | 'edit'>('templates')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedCategories, setExpandedCategories] = useState<
    Partial<Record<TextTemplateCategoryId, boolean>>
  >({})
  const [fontCategory, setFontCategory] = useState<FontFamilyOption['category']>('Sans')
  const idSeqRef = useRef(0)

  const selectedText = texts.find((t) => t.id === selectedId) ?? null
  const selectedGraphic = textGraphics.find((g) => g.id === selectedId) ?? null
  const activeText = selectedText ?? (!selectedGraphic ? texts[texts.length - 1] ?? null : null)
  const totalLayers = texts.length + textGraphics.length

  const handleAddText = () => {
    idSeqRef.current += 1
    const nextSize = image
      ? Math.max(24, Math.round(Math.min(image.width, image.height) * 0.06))
      : textDraft.fontSize
    const boxW = image ? Math.min(image.width * 0.78, 320) : 220
    const cx = image ? Math.max(12, Math.round((image.width - boxW) / 2)) : 60
    const cy = image ? Math.max(12, Math.round(image.height * 0.45)) : 120
    addText({
      id: `text-${Date.now()}-${idSeqRef.current}`,
      x: cx,
      y: cy,
      width: boxW,
      rotation: textDraft.rotation,
      text: 'PIXORA Studio',
      fontSize: nextSize,
      fontFamily: textDraft.fontFamily,
      fontWeight: textDraft.fontWeight,
      fontStyle: textDraft.fontStyle,
      underline: textDraft.underline,
      textAlign: textDraft.textAlign,
      fill: textDraft.fill,
      opacity: textDraft.opacity,
      shadow: { ...textDraft.shadow },
    })
    setViewMode('edit')
  }

  const handleAddTemplate = (tpl: TextTemplateItem) => {
    if (!image) return
    const parsed = parseSvgTemplateForCanvas({
      template: tpl,
      imageWidth: image.width,
      imageHeight: image.height,
      textDraft,
    })
    if (parsed.texts.length > 0 || parsed.graphic) {
      addTextTemplate(parsed)
      setViewMode('edit')
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return TEXT_TEMPLATE_CATEGORIES
    return TEXT_TEMPLATE_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          item.label.toLowerCase().includes(normalizedQuery) ||
          item.keywords.toLowerCase().includes(normalizedQuery) ||
          cat.label.toLowerCase().includes(normalizedQuery),
      ),
    })).filter((cat) => cat.items.length > 0)
  }, [normalizedQuery])

  const fontsInGroup = useMemo(
    () => FONT_FAMILIES.filter((f) => f.category === fontCategory),
    [fontCategory],
  )

  return (
    <View>
      {/* Top Action Bar */}
      <View className="mb-2.5 flex-row items-center gap-2">
        <Pressable
          onPress={handleAddText}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-2.5 active:opacity-85"
        >
          <Plus size={15} color="#ffffff" />
          <Text className="text-xs font-bold text-white">Add Text</Text>
        </Pressable>

        <View className="flex-row rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800">
          <Pressable
            onPress={() => setViewMode('templates')}
            className={`flex-row items-center gap-1 rounded-lg px-2.5 py-1.5 ${
              viewMode === 'templates' ? 'bg-white dark:bg-slate-900' : ''
            }`}
          >
            <Sparkles size={12} color={viewMode === 'templates' ? '#02806a' : '#64748b'} />
            <Text
              className={`text-[11px] font-bold ${
                viewMode === 'templates'
                  ? 'text-brand-700 dark:text-brand-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Templates
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setViewMode('edit')}
            className={`flex-row items-center gap-1 rounded-lg px-2.5 py-1.5 ${
              viewMode === 'edit' ? 'bg-white dark:bg-slate-900' : ''
            }`}
          >
            <Type size={12} color={viewMode === 'edit' ? '#02806a' : '#64748b'} />
            <Text
              className={`text-[11px] font-bold ${
                viewMode === 'edit'
                  ? 'text-brand-700 dark:text-brand-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Edit {totalLayers > 0 ? `(${totalLayers})` : ''}
            </Text>
          </Pressable>
        </View>
      </View>

      {viewMode === 'templates' ? (
        <ScrollView showsVerticalScrollIndicator={false} className="max-h-56">
          {/* Search Text Combination */}
          <View className="mb-3 flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-slate-700 dark:bg-slate-900">
            <Search size={14} color="#94a3b8" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search Text Combination"
              placeholderTextColor="#94a3b8"
              className="ml-2 flex-1 py-2 text-xs text-ink dark:text-white"
            />
            {searchQuery ? (
              <Pressable onPress={() => setSearchQuery('')}>
                <X size={14} color="#94a3b8" />
              </Pressable>
            ) : null}
          </View>

          {filteredCategories.length === 0 ? (
            <Text className="py-5 text-center text-xs text-slate-400">
              No matching text templates found.
            </Text>
          ) : (
            <View className="gap-3.5 pb-2">
              {filteredCategories.map((category) => {
                const isExpanded = Boolean(expandedCategories[category.id]) || Boolean(normalizedQuery)
                const hasMore = category.items.length > 6 && !normalizedQuery
                const visibleItems = isExpanded ? category.items : category.items.slice(0, 6)

                return (
                  <View key={category.id}>
                    <View className="mb-2 flex-row items-center justify-between">
                      <Text className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {category.label}
                      </Text>
                      {hasMore ? (
                        <Pressable
                          onPress={() =>
                            setExpandedCategories((prev) => ({
                              ...prev,
                              [category.id]: !isExpanded,
                            }))
                          }
                          className="flex-row items-center gap-0.5"
                        >
                          <Text className="text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                            {isExpanded ? 'Less' : 'More'}
                          </Text>
                          <ChevronRight size={13} color="#029a80" />
                        </Pressable>
                      ) : null}
                    </View>

                    <View className="flex-row flex-wrap justify-between gap-y-2">
                      {visibleItems.map((tpl) => (
                        <Pressable
                          key={tpl.id}
                          onPress={() => handleAddTemplate(tpl)}
                          className="w-[32%] active:opacity-80"
                        >
                          <TemplatePreview item={tpl} />
                        </Pressable>
                      ))}
                    </View>
                  </View>
                )
              })}
            </View>
          )}
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} className="max-h-56">
          {/* Layer Switcher for Text & Template Graphics */}
          {totalLayers > 0 ? (
            <View className="mb-2.5">
              <View className="mb-1.5 flex-row items-center gap-1.5">
                <Layers size={12} color="#64748b" />
                <Text className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Layers ({totalLayers})
                </Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-1.5">
                  {texts.map((item) => {
                    const active = item.id === activeText?.id && !selectedGraphic
                    return (
                      <Pressable
                        key={item.id}
                        onPress={() => setSelectedId(item.id)}
                        className={`flex-row items-center gap-1.5 rounded-xl border px-2.5 py-1.5 ${
                          active
                            ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/20'
                            : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                        }`}
                      >
                        <Text
                          numberOfLines={1}
                          className={`max-w-[90px] text-xs font-semibold ${
                            active
                              ? 'text-brand-700 dark:text-brand-300'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {item.text || 'Text'}
                        </Text>
                        <Pressable onPress={() => deleteSelected(item.id)}>
                          <Trash2 size={12} color="#e11d48" />
                        </Pressable>
                      </Pressable>
                    )
                  })}
                  {textGraphics.map((g) => {
                    const active = g.id === selectedGraphic?.id
                    return (
                      <Pressable
                        key={g.id}
                        onPress={() => setSelectedId(g.id)}
                        className={`flex-row items-center gap-1.5 rounded-xl border px-2.5 py-1.5 ${
                          active
                            ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/20'
                            : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                        }`}
                      >
                        <Text
                          numberOfLines={1}
                          className={`max-w-[95px] text-xs font-semibold ${
                            active
                              ? 'text-brand-700 dark:text-brand-300'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {g.label}
                        </Text>
                        <Pressable onPress={() => deleteSelected(g.id)}>
                          <Trash2 size={12} color="#e11d48" />
                        </Pressable>
                      </Pressable>
                    )
                  })}
                </View>
              </ScrollView>
            </View>
          ) : null}

          {selectedGraphic ? (
            <View>
              <View className="mb-2 flex-row items-center justify-between">
                <Text className="text-xs font-bold text-ink dark:text-white">
                  {selectedGraphic.label}
                </Text>
                <Pressable
                  onPress={() => deleteSelected(selectedGraphic.id)}
                  className="flex-row items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 dark:bg-rose-950/40"
                >
                  <Trash2 size={13} color="#e11d48" />
                  <Text className="text-[11px] font-bold text-rose-600">Delete</Text>
                </Pressable>
              </View>
              <RangeSlider
                label="Opacity"
                value={selectedGraphic.opacity}
                min={5}
                max={100}
                defaultValue={100}
                unit="%"
                onChange={(opacity) => updateTextGraphic(selectedGraphic.id, { opacity }, false)}
              />
              <RangeSlider
                label="Rotation"
                value={selectedGraphic.rotation}
                min={-180}
                max={180}
                defaultValue={0}
                unit="°"
                onChange={(rotation) => updateTextGraphic(selectedGraphic.id, { rotation }, false)}
              />
            </View>
          ) : activeText ? (
            <View>
              <TextInput
                value={activeText.text}
                onChangeText={(txt) => updateText(activeText.id, { text: txt }, false)}
                placeholder="Enter text..."
                placeholderTextColor="#94a3b8"
                className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-ink dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />

              {/* Font Categories + 37 Font Families */}
              <View className="mb-2 flex-row gap-1">
                {FONT_GROUPS.map((cat) => {
                  const active = fontCategory === cat
                  return (
                    <Pressable
                      key={cat}
                      onPress={() => setFontCategory(cat)}
                      className={`flex-1 items-center rounded-lg py-1 ${
                        active ? 'bg-brand-600' : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    >
                      <Text
                        className={`text-[10px] font-bold ${
                          active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                <View className="flex-row gap-1.5">
                  {fontsInGroup.map((f) => {
                    const active = activeText.fontFamily === f.value
                    return (
                      <Pressable
                        key={f.label}
                        onPress={() => {
                          setTextDraft({ fontFamily: f.value })
                          updateText(activeText.id, { fontFamily: f.value })
                        }}
                        className={`items-center rounded-xl border px-3 py-1.5 ${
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
              </ScrollView>

              <View className="mb-3 flex-row items-center justify-between gap-2">
                <View className="flex-row gap-1.5">
                  <Pressable
                    onPress={() =>
                      updateText(activeText.id, {
                        fontWeight: activeText.fontWeight === 'bold' ? 'normal' : 'bold',
                      })
                    }
                    className={`h-9 w-9 items-center justify-center rounded-xl border ${
                      activeText.fontWeight === 'bold'
                        ? 'border-brand-600 bg-brand-600'
                        : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                    }`}
                  >
                    <Bold size={15} color={activeText.fontWeight === 'bold' ? '#ffffff' : '#64748b'} />
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      updateText(activeText.id, {
                        fontStyle: activeText.fontStyle === 'italic' ? 'normal' : 'italic',
                      })
                    }
                    className={`h-9 w-9 items-center justify-center rounded-xl border ${
                      activeText.fontStyle === 'italic'
                        ? 'border-brand-600 bg-brand-600'
                        : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                    }`}
                  >
                    <Italic
                      size={15}
                      color={activeText.fontStyle === 'italic' ? '#ffffff' : '#64748b'}
                    />
                  </Pressable>

                  <Pressable
                    onPress={() =>
                      updateText(activeText.id, { underline: !activeText.underline })
                    }
                    className={`h-9 w-9 items-center justify-center rounded-xl border ${
                      activeText.underline
                        ? 'border-brand-600 bg-brand-600'
                        : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
                    }`}
                  >
                    <Underline size={15} color={activeText.underline ? '#ffffff' : '#64748b'} />
                  </Pressable>
                </View>

                <View className="flex-row gap-1.5">
                  {(['left', 'center', 'right'] as const).map((align) => {
                    const Icon =
                      align === 'left' ? AlignLeft : align === 'center' ? AlignCenter : AlignRight
                    const active = activeText.textAlign === align
                    return (
                      <Pressable
                        key={align}
                        onPress={() => updateText(activeText.id, { textAlign: align })}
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
                value={activeText.fontSize}
                min={12}
                max={160}
                defaultValue={36}
                unit="px"
                onChange={(v) => updateText(activeText.id, { fontSize: v }, false)}
              />

              <RangeSlider
                label="Rotation"
                value={activeText.rotation}
                min={-180}
                max={180}
                defaultValue={0}
                unit="°"
                onChange={(v) => updateText(activeText.id, { rotation: v }, false)}
              />

              <RangeSlider
                label="Opacity"
                value={activeText.opacity}
                min={10}
                max={100}
                defaultValue={100}
                unit="%"
                onChange={(v) => updateText(activeText.id, { opacity: v }, false)}
              />

              <ColorPickerGrid
                label="Text Color"
                value={activeText.fill}
                onChange={(fill) => updateText(activeText.id, { fill })}
              />

              <View className="flex-row items-center justify-between py-1">
                <Text className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Drop Shadow
                </Text>
                <Switch
                  value={activeText.shadow.enabled}
                  onValueChange={(enabled) =>
                    updateText(activeText.id, { shadow: { ...activeText.shadow, enabled } })
                  }
                  trackColor={{ false: '#cbd5e1', true: '#08a88d' }}
                />
              </View>

              {activeText.shadow.enabled ? (
                <View className="mt-1">
                  <RangeSlider
                    label="Shadow Blur"
                    value={activeText.shadow.blur}
                    min={0}
                    max={30}
                    defaultValue={6}
                    unit="px"
                    onChange={(blur) =>
                      updateText(activeText.id, { shadow: { ...activeText.shadow, blur } }, false)
                    }
                  />
                  <RangeSlider
                    label="Shadow Offset X"
                    value={activeText.shadow.offsetX}
                    min={-25}
                    max={25}
                    defaultValue={2}
                    unit="px"
                    onChange={(offsetX) =>
                      updateText(activeText.id, { shadow: { ...activeText.shadow, offsetX } }, false)
                    }
                  />
                  <RangeSlider
                    label="Shadow Offset Y"
                    value={activeText.shadow.offsetY}
                    min={-25}
                    max={25}
                    defaultValue={2}
                    unit="px"
                    onChange={(offsetY) =>
                      updateText(activeText.id, { shadow: { ...activeText.shadow, offsetY } }, false)
                    }
                  />
                  <ColorPickerGrid
                    label="Shadow Color"
                    value={activeText.shadow.color}
                    onChange={(color) =>
                      updateText(activeText.id, { shadow: { ...activeText.shadow, color } })
                    }
                  />
                </View>
              ) : null}
            </View>
          ) : (
            <Text className="py-3 text-center text-xs text-slate-400">
              Tap &ldquo;Add Text&rdquo; or pick a template from Templates.
            </Text>
          )}
        </ScrollView>
      )}
    </View>
  )
}
