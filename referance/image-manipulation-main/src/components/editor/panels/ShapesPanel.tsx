'use client'

import { Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { ShapeIcon, shapeOptions } from '@/lib/shapes'
import { useEditorStore } from '@/store/editorStore'
import type { EditorSnapshot, ShapeType, StrokeStyle } from '@/types/editor'
import { ColorPickerGrid } from '../ui/ColorPickerGrid'
import { RangeSlider } from '../ui/RangeSlider'

export function ShapesPanel() {
  const image = useEditorStore((s) => s.image)
  const texts = useEditorStore((s) => s.texts)
  const shapes = useEditorStore((s) => s.shapes)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const selectedId = useEditorStore((s) => s.selectedId)
  const addShape = useEditorStore((s) => s.addShape)
  const updateShape = useEditorStore((s) => s.updateShape)
  const deleteSelected = useEditorStore((s) => s.deleteSelected)
  const pushHistorySnapshot = useEditorStore((s) => s.pushHistorySnapshot)

  const [draftType, setDraftType] = useState<ShapeType>('rectangle')
  const [draftFill, setDraftFill] = useState('#0d9488')
  const [draftStroke, setDraftStroke] = useState('#0f172a')
  const [draftStrokeWidth, setDraftStrokeWidth] = useState(2)
  const [draftStrokeStyle, setDraftStrokeStyle] = useState<StrokeStyle>('solid')
  const dragSnapshotRef = useRef<EditorSnapshot | null>(null)

  const selectedShape = shapes.find((s) => s.id === selectedId) ?? null

  const startDragSnapshot = () => {
    if (!selectedShape) return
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
  const activeType = selectedShape?.type ?? draftType
  const fill = selectedShape?.fill ?? draftFill
  const stroke = selectedShape?.stroke ?? draftStroke
  const strokeWidth = selectedShape?.strokeWidth ?? draftStrokeWidth
  const strokeStyle = selectedShape?.strokeStyle ?? draftStrokeStyle

  const handleAddShape = (type: ShapeType) => {
    if (!image) return
    setDraftType(type)
    const size = Math.max(60, Math.round(Math.min(image.width, image.height) * 0.22))
    addShape({
      id: `shape-${Date.now()}`,
      type,
      x: Math.max(10, image.width / 2 - size / 2),
      y: Math.max(10, image.height / 2 - size / 2),
      width: size,
      height: type === 'line' ? Math.max(16, Math.round(size * 0.15)) : size,
      rotation: 0,
      fill: draftFill,
      stroke: draftStroke,
      strokeWidth: draftStrokeWidth,
      strokeStyle: draftStrokeStyle,
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Add Shape
        </h2>
        <div className="grid grid-cols-5 gap-1.5">
          {shapeOptions.map((shape) => (
            <button
              key={shape.id}
              type="button"
              title={shape.label}
              aria-label={shape.label}
              onClick={() => handleAddShape(shape.id)}
              className={`flex h-9 cursor-pointer items-center justify-center rounded-lg border transition ${
                activeType === shape.id
                  ? 'border-teal-500 bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <ShapeIcon type={shape.id} className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
        <ColorPickerGrid
          label="Fill Color"
          value={fill}
          onChange={(color) => {
            setDraftFill(color)
            if (selectedShape) updateShape(selectedShape.id, { fill: color })
          }}
        />
      </div>

      <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
        <ColorPickerGrid
          label="Border Color"
          value={stroke}
          onChange={(color) => {
            setDraftStroke(color)
            if (selectedShape) updateShape(selectedShape.id, { stroke: color })
          }}
        />
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <RangeSlider
          id="shape-border-width"
          label="Border Width"
          min={0}
          max={20}
          value={strokeWidth}
          defaultValue={2}
          unit="px"
          onInteractionStart={startDragSnapshot}
          onInteractionEnd={endDragSnapshot}
          onChange={(w) => {
            setDraftStrokeWidth(w)
            if (selectedShape) updateShape(selectedShape.id, { strokeWidth: w }, false)
          }}
          onReset={() => {
            setDraftStrokeWidth(2)
            if (selectedShape) updateShape(selectedShape.id, { strokeWidth: 2 })
          }}
        />

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Border Style
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-800/70">
            {(['solid', 'dashed', 'dotted'] as StrokeStyle[]).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => {
                  setDraftStrokeStyle(style)
                  if (selectedShape) updateShape(selectedShape.id, { strokeStyle: style })
                }}
                className={`h-7 cursor-pointer rounded text-[11px] font-semibold capitalize transition ${
                  strokeStyle === style
                    ? 'bg-white text-teal-600 shadow-2xs dark:bg-slate-700 dark:text-teal-300'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>
      </div>

      {selectedShape && (
        <button
          type="button"
          onClick={() => deleteSelected(selectedShape.id)}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete Selected Shape
        </button>
      )}
    </div>
  )
}
