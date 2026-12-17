'use client'

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Plus,
  Trash2,
  Underline,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { useEditorStore } from '@/store/editorStore'
import {
  DEFAULT_TEXT_SHADOW,
  type EditorSnapshot,
  type TextAlign,
  type TextShadowConfig,
} from '@/types/editor'
import { ColorPickerGrid } from '../ui/ColorPickerGrid'
import { RangeSlider } from '../ui/RangeSlider'

const FONT_FAMILIES = [
  { label: 'Sans-Serif (Inter)', value: 'Inter, sans-serif' },
  { label: 'Serif (Georgia)', value: 'Georgia, serif' },
  { label: 'Classic (Times)', value: 'Times New Roman, serif' },
  { label: 'Display (Impact)', value: 'Impact, sans-serif' },
  { label: 'Trebuchet MS', value: 'Trebuchet MS, sans-serif' },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
  { label: 'Monospace', value: 'Courier New, monospace' },
  { label: 'Cursive', value: 'Comic Sans MS, cursive' },
]

export function TextPanel() {
  const image = useEditorStore((s) => s.image)
  const texts = useEditorStore((s) => s.texts)
  const shapes = useEditorStore((s) => s.shapes)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const selectedId = useEditorStore((s) => s.selectedId)
  const setSelectedId = useEditorStore((s) => s.setSelectedId)
  const addText = useEditorStore((s) => s.addText)
  const updateText = useEditorStore((s) => s.updateText)
  const deleteSelected = useEditorStore((s) => s.deleteSelected)
  const pushHistorySnapshot = useEditorStore((s) => s.pushHistorySnapshot)

  const [draftFontFamily, setDraftFontFamily] = useState('Inter, sans-serif')
  const [draftFontSize, setDraftFontSize] = useState(36)
  const [draftFontWeight, setDraftFontWeight] = useState<'normal' | 'bold'>('normal')
  const [draftFontStyle, setDraftFontStyle] = useState<'normal' | 'italic'>('normal')
  const [draftUnderline, setDraftUnderline] = useState(false)
  const [draftTextAlign, setDraftTextAlign] = useState<TextAlign>('left')
  const [draftColor, setDraftColor] = useState('#ffffff')
  const [draftOpacity, setDraftOpacity] = useState(100)
  const [draftRotation, setDraftRotation] = useState(0)
  const [draftShadow, setDraftShadow] = useState<TextShadowConfig>({ ...DEFAULT_TEXT_SHADOW })

  const dragSnapshotRef = useRef<EditorSnapshot | null>(null)

  const selectedText = texts.find((t) => t.id === selectedId) ?? null

  const startDragSnapshot = () => {
    if (!selectedText) return
    dragSnapshotRef.current = {
      image,
      texts,
      shapes,
      adjustments: { ...adjustments },
      filter: { ...filter },
      frame: { ...frame },
    }
  }

  const endDragSnapshot = () => {
    if (dragSnapshotRef.current) {
      pushHistorySnapshot(dragSnapshotRef.current)
      dragSnapshotRef.current = null
    }
  }

  const fontFamily = selectedText?.fontFamily ?? draftFontFamily
  const fontSize = selectedText?.fontSize ?? draftFontSize
  const fontWeight = selectedText?.fontWeight ?? draftFontWeight
  const fontStyle = selectedText?.fontStyle ?? draftFontStyle
  const underline = selectedText?.underline ?? draftUnderline
  const textAlign = selectedText?.textAlign ?? draftTextAlign
  const color = selectedText?.fill ?? draftColor
  const opacity = selectedText?.opacity ?? draftOpacity
  const rotation = Math.round(selectedText?.rotation ?? draftRotation)
  const shadow = selectedText?.shadow ?? draftShadow

  const handleAddText = () => {
    if (!image) return
    const nextSize =
      draftFontSize || Math.max(20, Math.round(Math.min(image.width, image.height) * 0.06))
    addText({
      id: `text-${Date.now()}`,
      x: Math.max(12, image.width / 2 - 140),
      y: Math.max(12, image.height / 2 - nextSize / 2),
      width: Math.min(image.width * 0.8, 300),
      rotation: draftRotation,
      text: 'Double-click to edit',
      fontSize: nextSize,
      fontFamily: draftFontFamily,
      fontWeight: draftFontWeight,
      fontStyle: draftFontStyle,
      underline: draftUnderline,
      textAlign: draftTextAlign,
      fill: draftColor,
      opacity: draftOpacity,
      shadow: { ...draftShadow },
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <button
        type="button"
        onClick={handleAddText}
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-700"
      >
        <Plus className="h-3.5 w-3.5" />
        Add Text
      </button>

      {texts.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Text Layers ({texts.length})
          </span>
          <div className="flex max-h-24 flex-col gap-1 overflow-y-auto">
            {texts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`flex cursor-pointer items-center justify-between rounded-md border px-2.5 py-1.5 text-left text-xs transition ${
                  item.id === selectedId
                    ? 'border-teal-500 bg-teal-50 font-semibold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300'
                }`}
              >
                <span className="truncate">{item.text || 'Empty text'}</span>
                <span className="ml-2 shrink-0 text-[10px] text-slate-400">
                  {item.fontSize}px
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedText && (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="text-content-box"
            className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Text Content
          </label>
          <textarea
            id="text-content-box"
            rows={2}
            value={selectedText.text}
            onFocus={startDragSnapshot}
            onBlur={endDragSnapshot}
            onChange={(e) => updateText(selectedText.id, { text: e.target.value }, false)}
            className="w-full resize-none rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="text-font-family"
            className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Font
          </label>
          <select
            id="text-font-family"
            value={fontFamily}
            onChange={(e) => {
              const val = e.target.value
              setDraftFontFamily(val)
              if (selectedText) updateText(selectedText.id, { fontFamily: val })
            }}
            className="h-8 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {FONT_FAMILIES.map((f) => (
              <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <RangeSlider
          id="text-font-size"
          label="Font Size"
          min={8}
          max={160}
          value={fontSize}
          defaultValue={36}
          unit="px"
          onInteractionStart={startDragSnapshot}
          onInteractionEnd={endDragSnapshot}
          onChange={(val) => {
            setDraftFontSize(val)
            if (selectedText) updateText(selectedText.id, { fontSize: val }, false)
          }}
          onReset={() => {
            setDraftFontSize(36)
            if (selectedText) updateText(selectedText.id, { fontSize: 36 })
          }}
        />

        <div className="grid grid-cols-2 gap-2">
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              title="Bold"
              aria-label="Bold"
              onClick={() => {
                const next = fontWeight === 'bold' ? 'normal' : 'bold'
                setDraftFontWeight(next)
                if (selectedText) updateText(selectedText.id, { fontWeight: next })
              }}
              className={`flex h-8 cursor-pointer items-center justify-center rounded-md border transition ${
                fontWeight === 'bold'
                  ? 'border-teal-500 bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Bold className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Italic"
              aria-label="Italic"
              onClick={() => {
                const next = fontStyle === 'italic' ? 'normal' : 'italic'
                setDraftFontStyle(next)
                if (selectedText) updateText(selectedText.id, { fontStyle: next })
              }}
              className={`flex h-8 cursor-pointer items-center justify-center rounded-md border transition ${
                fontStyle === 'italic'
                  ? 'border-teal-500 bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Italic className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Underline"
              aria-label="Underline"
              onClick={() => {
                const next = !underline
                setDraftUnderline(next)
                if (selectedText) updateText(selectedText.id, { underline: next })
              }}
              className={`flex h-8 cursor-pointer items-center justify-center rounded-md border transition ${
                underline
                  ? 'border-teal-500 bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Underline className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'left', Icon: AlignLeft },
                { id: 'center', Icon: AlignCenter },
                { id: 'right', Icon: AlignRight },
              ] as const
            ).map(({ id, Icon }) => (
              <button
                key={id}
                type="button"
                title={`Align ${id}`}
                aria-label={`Align ${id}`}
                onClick={() => {
                  setDraftTextAlign(id)
                  if (selectedText) updateText(selectedText.id, { textAlign: id })
                }}
                className={`flex h-8 cursor-pointer items-center justify-center rounded-md border transition ${
                  textAlign === id
                    ? 'border-teal-500 bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
        <ColorPickerGrid
          label="Text Color"
          value={color}
          onChange={(next) => {
            setDraftColor(next)
            if (selectedText) updateText(selectedText.id, { fill: next })
          }}
        />
      </div>

      <div className="flex flex-col gap-3.5 border-t border-slate-200 pt-4 dark:border-slate-800">
        <RangeSlider
          id="text-opacity"
          label="Opacity"
          min={5}
          max={100}
          value={opacity}
          defaultValue={100}
          unit="%"
          onInteractionStart={startDragSnapshot}
          onInteractionEnd={endDragSnapshot}
          onChange={(val) => {
            setDraftOpacity(val)
            if (selectedText) updateText(selectedText.id, { opacity: val }, false)
          }}
          onReset={() => {
            setDraftOpacity(100)
            if (selectedText) updateText(selectedText.id, { opacity: 100 })
          }}
        />
        <RangeSlider
          id="text-rotation"
          label="Rotation"
          min={-180}
          max={180}
          value={rotation}
          defaultValue={0}
          unit="°"
          onInteractionStart={startDragSnapshot}
          onInteractionEnd={endDragSnapshot}
          onChange={(val) => {
            setDraftRotation(val)
            if (selectedText) updateText(selectedText.id, { rotation: val }, false)
          }}
          onReset={() => {
            setDraftRotation(0)
            if (selectedText) updateText(selectedText.id, { rotation: 0 })
          }}
        />
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Drop Shadow
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={shadow.enabled}
            onClick={() => {
              const nextShadow = { ...shadow, enabled: !shadow.enabled }
              setDraftShadow(nextShadow)
              if (selectedText) updateText(selectedText.id, { shadow: nextShadow })
            }}
            className={`relative h-5 w-9 cursor-pointer rounded-full transition ${
              shadow.enabled ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                shadow.enabled ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {shadow.enabled && (
          <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">Shadow Color</span>
              <input
                type="color"
                value={shadow.color}
                onChange={(e) => {
                  const nextShadow = { ...shadow, color: e.target.value }
                  setDraftShadow(nextShadow)
                  if (selectedText) updateText(selectedText.id, { shadow: nextShadow })
                }}
                aria-label="Shadow color"
                className="h-6 w-8 cursor-pointer rounded border border-slate-300 bg-transparent dark:border-slate-600 "
              />
            </div>
            <RangeSlider
              id="shadow-blur"
              label="Blur" 
              min={0}
              max={30}
              value={shadow.blur}
              defaultValue={6}
              unit="px"
              onInteractionStart={startDragSnapshot}
              onInteractionEnd={endDragSnapshot}
              onChange={(val) => {
                const nextShadow = { ...shadow, blur: val }
                setDraftShadow(nextShadow)
                if (selectedText) updateText(selectedText.id, { shadow: nextShadow }, false)
              }}
              onReset={() => {
                const nextShadow = { ...shadow, blur: 6 }
                setDraftShadow(nextShadow)
                if (selectedText) updateText(selectedText.id, { shadow: nextShadow })
              }}
            />
            <RangeSlider
              id="shadow-offset-x"
              label="Offset X"
              min={-25}
              max={25}
              value={shadow.offsetX}
              defaultValue={2}
              unit="px"
              onInteractionStart={startDragSnapshot}
              onInteractionEnd={endDragSnapshot}
              onChange={(val) => {
                const nextShadow = { ...shadow, offsetX: val }
                setDraftShadow(nextShadow)
                if (selectedText) updateText(selectedText.id, { shadow: nextShadow }, false)
              }}
              onReset={() => {
                const nextShadow = { ...shadow, offsetX: 2 }
                setDraftShadow(nextShadow)
                if (selectedText) updateText(selectedText.id, { shadow: nextShadow })
              }}
            />
            <RangeSlider
              id="shadow-offset-y"
              label="Offset Y"
              min={-25}
              max={25}
              value={shadow.offsetY}
              defaultValue={2}
              unit="px"
              onInteractionStart={startDragSnapshot}
              onInteractionEnd={endDragSnapshot}
              onChange={(val) => {
                const nextShadow = { ...shadow, offsetY: val }
                setDraftShadow(nextShadow)
                if (selectedText) updateText(selectedText.id, { shadow: nextShadow }, false)
              }}
              onReset={() => {
                const nextShadow = { ...shadow, offsetY: 2 }
                setDraftShadow(nextShadow)
                if (selectedText) updateText(selectedText.id, { shadow: nextShadow })
              }}
            />
          </div>
        )}
      </div>

      {selectedText && (
        <button
          type="button"
          onClick={() => deleteSelected(selectedText.id)}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete Selected Text
        </button>
      )}
    </div>
  )
}
