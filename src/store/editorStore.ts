import { create } from 'zustand'
import { isAspectLockedCropShape } from '@/lib/cropShapes'
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_FILTER,
  DEFAULT_FRAME,
  DEFAULT_TEXT_DRAFT,
  type CropRegion,
  type CropShapeType,
  type CropTargetSize,
  type EditorSnapshot,
  type EditorTab,
  type FilterSettings,
  type FrameSettings,
  type ImageAdjustments,
  type ImageState,
  type MosaicBrushMode,
  type MosaicPattern,
  type MosaicStroke,
  type ShapeObject,
  type ShapeType,
  type StrokeStyle,
  type TextAlign,
  type TextDraftSettings,
  type TextGraphicObject,
  type TextObject,
} from '@/types/editor'

export type {
  CropRegion,
  CropShapeType,
  CropTargetSize,
  EditorSnapshot,
  EditorTab,
  FilterSettings,
  FrameSettings,
  ImageAdjustments,
  ImageState,
  MosaicBrushMode,
  MosaicPattern,
  MosaicStroke,
  ShapeObject,
  ShapeType,
  StrokeStyle,
  TextAlign,
  TextDraftSettings,
  TextGraphicObject,
  TextObject,
}

type EditorStore = {
  image: ImageState | null
  texts: TextObject[]
  textGraphics: TextGraphicObject[]
  shapes: ShapeObject[]
  textDraft: TextDraftSettings
  adjustments: ImageAdjustments
  filter: FilterSettings
  frame: FrameSettings
  selectedId: string | null
  activeTab: EditorTab
  zoom: number | 'fit'
  isComparing: boolean

  // Crop state
  isCropping: boolean
  cropShape: CropShapeType
  cropAspect: number | null
  cropCornerRadius: number
  cropRegion: CropRegion | null
  cropTargetSize: CropTargetSize | null
  cropResetTick: number

  // Mosaic brush state
  isMosaicMode: boolean
  mosaicPattern: MosaicPattern
  mosaicIntensity: number
  mosaicBrushMode: MosaicBrushMode
  mosaicBrushSize: number
  mosaicHasStrokes: boolean
  mosaicStrokes: MosaicStroke[]
  mosaicApplyTick: number
  mosaicResetTick: number

  // History
  history: EditorSnapshot[]
  future: EditorSnapshot[]

  // Actions
  setActiveTab: (tab: EditorTab) => void
  setSelectedId: (id: string | null) => void
  setZoom: (zoom: number | 'fit') => void
  setIsComparing: (comparing: boolean) => void
  loadImage: (image: ImageState, pushHistory?: boolean) => void
  commitState: (next: Partial<EditorSnapshot>) => void
  pushHistorySnapshot: (snapshot: EditorSnapshot) => void

  setAdjustments: (
    updater: Partial<ImageAdjustments> | ((prev: ImageAdjustments) => ImageAdjustments),
  ) => void
  resetAdjustments: () => void
  setFilter: (updater: Partial<FilterSettings> | ((prev: FilterSettings) => FilterSettings)) => void
  resetFilter: () => void
  setFrame: (updater: Partial<FrameSettings> | ((prev: FrameSettings) => FrameSettings)) => void
  resetFrame: () => void

  setIsCropping: (cropping: boolean) => void
  setCropShape: (shape: CropShapeType) => void
  setCropAspect: (aspect: number | null) => void
  setCropCornerRadius: (radius: number) => void
  setCropRegion: (region: CropRegion | null) => void
  setCropTargetSize: (target: CropTargetSize | null) => void

  setIsMosaicMode: (active: boolean) => void
  setMosaicPattern: (pattern: MosaicPattern) => void
  setMosaicIntensity: (intensity: number) => void
  setMosaicBrushMode: (mode: MosaicBrushMode) => void
  setMosaicBrushSize: (size: number) => void
  setMosaicHasStrokes: (hasStrokes: boolean) => void
  addMosaicStroke: (stroke: MosaicStroke) => void
  appendMosaicPoint: (point: { x: number; y: number }) => void
  clearMosaicStrokes: () => void
  triggerMosaicApply: () => void
  triggerMosaicCancel: () => void

  addText: (text: TextObject) => void
  updateText: (id: string, updates: Partial<TextObject>, recordHistory?: boolean) => void
  addTextGraphic: (graphic: TextGraphicObject) => void
  addTextTemplate: (payload: { texts: TextObject[]; graphic: TextGraphicObject | null }) => void
  updateTextGraphic: (
    id: string,
    updates: Partial<TextGraphicObject>,
    recordHistory?: boolean,
  ) => void
  setTextDraft: (updates: Partial<TextDraftSettings>) => void
  addShape: (shape: ShapeObject) => void
  updateShape: (id: string, updates: Partial<ShapeObject>, recordHistory?: boolean) => void
  deleteSelected: (id: string) => void
  undo: () => void
  redo: () => void
}

function makeSnapshot(state: EditorStore): EditorSnapshot {
  return {
    image: state.image,
    texts: state.texts,
    textGraphics: state.textGraphics,
    shapes: state.shapes,
    adjustments: { ...state.adjustments },
    filter: { ...state.filter },
    frame: { ...state.frame },
  }
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  image: null,
  texts: [],
  textGraphics: [],
  shapes: [],
  textDraft: { ...DEFAULT_TEXT_DRAFT, shadow: { ...DEFAULT_TEXT_DRAFT.shadow } },
  adjustments: { ...DEFAULT_ADJUSTMENTS },
  filter: { ...DEFAULT_FILTER },
  frame: { ...DEFAULT_FRAME },
  selectedId: null,
  activeTab: 'crop',
  zoom: 'fit',
  isComparing: false,

  isCropping: false,
  cropShape: 'freeform',
  cropAspect: null,
  cropCornerRadius: 16,
  cropRegion: null,
  cropTargetSize: null,
  cropResetTick: 0,

  isMosaicMode: false,
  mosaicPattern: 'square',
  mosaicIntensity: 50,
  mosaicBrushMode: 'add',
  mosaicBrushSize: 24,
  mosaicHasStrokes: false,
  mosaicStrokes: [],
  mosaicApplyTick: 0,
  mosaicResetTick: 0,

  history: [],
  future: [],

  setActiveTab: (activeTab) =>
    set((state) => ({
      activeTab,
      isCropping: activeTab === 'crop' ? state.isCropping : false,
      isMosaicMode: activeTab === 'adjust' ? state.isMosaicMode : false,
      mosaicHasStrokes: activeTab === 'adjust' ? state.mosaicHasStrokes : false,
      mosaicStrokes: activeTab === 'adjust' ? state.mosaicStrokes : [],
    })),

  setSelectedId: (selectedId) => set({ selectedId }),

  setZoom: (zoom) =>
    set({
      zoom: zoom === 'fit' ? 'fit' : Math.min(3, Math.max(0.15, Number(zoom.toFixed(2)))),
    }),

  setIsComparing: (isComparing) => set({ isComparing }),

  loadImage: (image, pushHistory = false) =>
    set((state) => {
      const base = {
        image,
        texts: [],
        textGraphics: [],
        shapes: [],
        adjustments: { ...DEFAULT_ADJUSTMENTS },
        filter: { ...DEFAULT_FILTER },
        frame: { ...DEFAULT_FRAME },
        selectedId: null,
        isCropping: false,
        cropRegion: null,
        cropTargetSize: null,
        isMosaicMode: false,
        mosaicHasStrokes: false,
        mosaicStrokes: [],
        zoom: 'fit' as const,
        isComparing: false,
      }
      if (pushHistory && state.image) {
        return {
          ...base,
          history: [...state.history.slice(-29), makeSnapshot(state)],
          future: [],
        }
      }
      return {
        ...base,
        history: [],
        future: [],
      }
    }),

  commitState: (next) =>
    set((state) => ({
      image: next.image !== undefined ? next.image : state.image,
      texts: next.texts !== undefined ? next.texts : state.texts,
      textGraphics: next.textGraphics !== undefined ? next.textGraphics : state.textGraphics,
      shapes: next.shapes !== undefined ? next.shapes : state.shapes,
      adjustments: next.adjustments !== undefined ? next.adjustments : state.adjustments,
      filter: next.filter !== undefined ? next.filter : state.filter,
      frame: next.frame !== undefined ? next.frame : state.frame,
      history: [...state.history.slice(-29), makeSnapshot(state)],
      future: [],
    })),

  pushHistorySnapshot: (snapshot) =>
    set((state) => ({
      history: [...state.history.slice(-29), snapshot],
      future: [],
    })),

  setAdjustments: (updater) =>
    set((state) => ({
      adjustments:
        typeof updater === 'function'
          ? updater(state.adjustments)
          : { ...state.adjustments, ...updater },
    })),

  resetAdjustments: () => set({ adjustments: { ...DEFAULT_ADJUSTMENTS } }),

  setFilter: (updater) =>
    set((state) => ({
      filter:
        typeof updater === 'function' ? updater(state.filter) : { ...state.filter, ...updater },
    })),

  resetFilter: () => set({ filter: { ...DEFAULT_FILTER } }),

  setFrame: (updater) =>
    set((state) => ({
      frame: typeof updater === 'function' ? updater(state.frame) : { ...state.frame, ...updater },
    })),

  resetFrame: () => set({ frame: { ...DEFAULT_FRAME } }),

  setIsCropping: (isCropping) =>
    set((state) => ({
      isCropping,
      isMosaicMode: isCropping ? false : state.isMosaicMode,
      mosaicStrokes: isCropping ? [] : state.mosaicStrokes,
      cropRegion: isCropping ? state.cropRegion : null,
      cropTargetSize: isCropping ? state.cropTargetSize : null,
    })),

  setCropShape: (cropShape) =>
    set((state) => ({
      cropShape,
      cropTargetSize: null,
      cropRegion: null,
      cropResetTick: state.cropResetTick + 1,
      cropAspect: isAspectLockedCropShape(cropShape)
        ? 1
        : cropShape === 'freeform'
          ? null
          : (cropShape === 'rectangle' || cropShape === 'ellipse') &&
              (state.cropAspect === null || state.cropAspect === 1)
            ? 3 / 2
            : state.cropAspect,
    })),

  setCropAspect: (cropAspect) =>
    set((state) => ({
      cropAspect,
      cropTargetSize: null,
      cropRegion: null,
      cropResetTick: state.cropResetTick + 1,
      cropShape:
        cropAspect !== 1 && isAspectLockedCropShape(state.cropShape)
          ? state.cropShape === 'circle'
            ? 'ellipse'
            : cropAspect === null
              ? 'freeform'
              : 'rectangle'
          : state.cropShape,
    })),
  setCropCornerRadius: (cropCornerRadius) => set({ cropCornerRadius }),
  setCropRegion: (cropRegion) => set({ cropRegion }),
  setCropTargetSize: (cropTargetSize) =>
    set((state) => ({
      cropTargetSize,
      cropShape: 'rectangle',
      cropAspect: cropTargetSize ? cropTargetSize.width / cropTargetSize.height : null,
      cropRegion: null,
      cropResetTick: state.cropResetTick + 1,
      isCropping: true,
    })),

  setIsMosaicMode: (isMosaicMode) =>
    set((state) => ({
      isMosaicMode,
      isCropping: isMosaicMode ? false : state.isCropping,
      selectedId: isMosaicMode ? null : state.selectedId,
      mosaicHasStrokes: isMosaicMode ? state.mosaicHasStrokes : false,
      mosaicStrokes: isMosaicMode ? state.mosaicStrokes : [],
      mosaicResetTick: isMosaicMode ? state.mosaicResetTick : state.mosaicResetTick + 1,
    })),
  setMosaicPattern: (mosaicPattern) => set({ mosaicPattern }),
  setMosaicIntensity: (mosaicIntensity) => set({ mosaicIntensity }),
  setMosaicBrushMode: (mosaicBrushMode) => set({ mosaicBrushMode }),
  setMosaicBrushSize: (mosaicBrushSize) => set({ mosaicBrushSize }),
  setMosaicHasStrokes: (mosaicHasStrokes) => set({ mosaicHasStrokes }),
  addMosaicStroke: (stroke) =>
    set((state) => ({
      mosaicStrokes: [...state.mosaicStrokes, stroke],
      mosaicHasStrokes: true,
    })),
  appendMosaicPoint: (point) =>
    set((state) => {
      if (state.mosaicStrokes.length === 0) return state
      const next = [...state.mosaicStrokes]
      const last = next[next.length - 1]
      next[next.length - 1] = { ...last, points: [...last.points, point] }
      return { mosaicStrokes: next }
    }),
  clearMosaicStrokes: () => set({ mosaicStrokes: [], mosaicHasStrokes: false }),
  triggerMosaicApply: () => set((state) => ({ mosaicApplyTick: state.mosaicApplyTick + 1 })),
  triggerMosaicCancel: () =>
    set((state) => ({
      isMosaicMode: false,
      mosaicHasStrokes: false,
      mosaicStrokes: [],
      mosaicResetTick: state.mosaicResetTick + 1,
    })),

  addText: (text) =>
    set((state) => ({
      texts: [...state.texts, text],
      selectedId: text.id,
      isCropping: false,
      history: [...state.history.slice(-29), makeSnapshot(state)],
      future: [],
    })),

  updateText: (id, updates, recordHistory = true) =>
    set((state) => {
      if (!state.texts.some((item) => item.id === id)) return state
      const nextTexts = state.texts.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      )
      if (!recordHistory) return { texts: nextTexts }
      return {
        texts: nextTexts,
        history: [...state.history.slice(-29), makeSnapshot(state)],
        future: [],
      }
    }),

  addTextGraphic: (graphic) =>
    set((state) => ({
      textGraphics: [...state.textGraphics, graphic],
      selectedId: graphic.id,
      isCropping: false,
      history: [...state.history.slice(-29), makeSnapshot(state)],
      future: [],
    })),

  addTextTemplate: ({ texts, graphic }) =>
    set((state) => ({
      texts: [...state.texts, ...texts],
      textGraphics: graphic ? [...state.textGraphics, graphic] : state.textGraphics,
      selectedId: texts[0]?.id ?? graphic?.id ?? state.selectedId,
      isCropping: false,
      history: [...state.history.slice(-29), makeSnapshot(state)],
      future: [],
    })),

  updateTextGraphic: (id, updates, recordHistory = true) =>
    set((state) => {
      if (!state.textGraphics.some((item) => item.id === id)) return state
      const nextGraphics = state.textGraphics.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      )
      if (!recordHistory) return { textGraphics: nextGraphics }
      return {
        textGraphics: nextGraphics,
        history: [...state.history.slice(-29), makeSnapshot(state)],
        future: [],
      }
    }),

  setTextDraft: (updates) =>
    set((state) => ({
      textDraft: {
        ...state.textDraft,
        ...updates,
        shadow: updates.shadow ? { ...updates.shadow } : state.textDraft.shadow,
      },
    })),

  addShape: (shape) =>
    set((state) => ({
      shapes: [...state.shapes, shape],
      selectedId: shape.id,
      isCropping: false,
      history: [...state.history.slice(-29), makeSnapshot(state)],
      future: [],
    })),

  updateShape: (id, updates, recordHistory = true) =>
    set((state) => {
      if (!state.shapes.some((item) => item.id === id)) return state
      const nextShapes = state.shapes.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      )
      if (!recordHistory) return { shapes: nextShapes }
      return {
        shapes: nextShapes,
        history: [...state.history.slice(-29), makeSnapshot(state)],
        future: [],
      }
    }),

  deleteSelected: (id) =>
    set((state) => {
      const nextTexts = state.texts.filter((item) => item.id !== id)
      const nextGraphics = state.textGraphics.filter((item) => item.id !== id)
      const nextShapes = state.shapes.filter((item) => item.id !== id)
      if (
        nextTexts.length === state.texts.length &&
        nextGraphics.length === state.textGraphics.length &&
        nextShapes.length === state.shapes.length
      ) {
        return state
      }
      return {
        texts: nextTexts,
        textGraphics: nextGraphics,
        shapes: nextShapes,
        selectedId: state.selectedId === id ? null : state.selectedId,
        history: [...state.history.slice(-29), makeSnapshot(state)],
        future: [],
      }
    }),

  undo: () => {
    const state = get()
    const previous = state.history.at(-1)
    if (!previous) return
    set({
      image: previous.image,
      texts: previous.texts,
      textGraphics: previous.textGraphics,
      shapes: previous.shapes,
      adjustments: previous.adjustments,
      filter: previous.filter,
      frame: previous.frame,
      selectedId: null,
      isCropping: false,
      isMosaicMode: false,
      mosaicHasStrokes: false,
      mosaicStrokes: [],
      cropRegion: null,
      cropTargetSize: null,
      history: state.history.slice(0, -1),
      future: [...state.future, makeSnapshot(state)],
    })
  },

  redo: () => {
    const state = get()
    const next = state.future.at(-1)
    if (!next) return
    set({
      image: next.image,
      texts: next.texts,
      textGraphics: next.textGraphics,
      shapes: next.shapes,
      adjustments: next.adjustments,
      filter: next.filter,
      frame: next.frame,
      selectedId: null,
      isCropping: false,
      isMosaicMode: false,
      mosaicHasStrokes: false,
      mosaicStrokes: [],
      cropRegion: null,
      cropTargetSize: null,
      future: state.future.slice(0, -1),
      history: [...state.history.slice(-29), makeSnapshot(state)],
    })
  },
}))
