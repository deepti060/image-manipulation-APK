export type TextAlign = 'left' | 'center' | 'right'

export type ShapeType =
  | 'rectangle'
  | 'rounded-rectangle'
  | 'circle'
  | 'ellipse'
  | 'triangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'star'
  | 'heart'
  | 'cross'
  | 'plus'
  | 'arrow'
  | 'left-arrow'
  | 'right-arrow'
  | 'up-arrow'
  | 'down-arrow'
  | 'chevron'
  | 'cloud'
  | 'lightning'
  | 'shield'
  | 'house'
  | 'tag'
  | 'bookmark'
  | 'trapezoid'
  | 'parallelogram'
  | 'ring'
  | 'burst'
  | 'line'

export type StrokeStyle = 'solid' | 'dashed' | 'dotted'

export type CropShapeType =
  | 'freeform'
  | 'rectangle'
  | 'square'
  | 'rounded-rectangle'
  | 'circle'
  | 'ellipse'
  | 'triangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'star'
  | 'heart'

export type FilterCategoryId =
  | 'scenes'
  | 'classic'
  | 'retro'
  | 'warm-winter'
  | 'greyscale'
  | 'vintage'
  | 'filmatic'
  | 'cinematic'
  | 'spring'
  | 'landscape'
  | 'artistic'
  | 'vignette-party'
  | 'portrait'
  | 'still-life'
  | 'oil-painted'
  | 'analog'
  | 'bw-cat'
  | 'refreshing'
  | 'sunned-up'
  | 'returned'
  | 'christmas'
  | 'lomo-cat'
  | 'mono'
  | 'serenity'

export type FilterPresetId = string

export type ImageAdjustments = {
  brightness: number // -100 to 100 (0 default)
  contrast: number // -100 to 100 (0 default)
  saturation: number // -100 to 100 (0 default)
  exposure: number // -100 to 100 (0 default)
  temperature: number // -100 to 100 (0 default)
  tint: number // -100 to 100 (0 default)
  highlights: number // -100 to 100 (0 default)
  shadows: number // -100 to 100 (0 default)
  sharpness: number // 0 to 100 (0 default)
  detail: number // 0 to 100 (0 default)
  gradation: number // -100 to 100 (0 default)
  grainIntensity: number // 0 to 100 (0 default)
  grainRoughness: number // 0 to 100 (50 default)
  vignette: number // 0 to 100 (0 default)
  blur: number // 0 to 20 (0 default)
  opacity: number // 10 to 100 (100 default)
  invert: boolean // false default
  straighten: number // -45 to 45 degrees (0 default)
}

export type MosaicPattern = 'square' | 'triangle' | 'hexagon'
export type MosaicBrushMode = 'add' | 'erase'

export type MosaicStroke = {
  points: { x: number; y: number }[]
  size: number
  mode: MosaicBrushMode
}

export type FilterSettings = {
  preset: FilterPresetId
  intensity: number // 0 to 100 (100 default)
}

export type TextShadowConfig = {
  enabled: boolean
  color: string
  blur: number
  offsetX: number
  offsetY: number
}

export type TextObject = {
  id: string
  x: number
  y: number
  width: number
  rotation: number
  text: string
  fontSize: number
  fontFamily: string
  fontWeight: 'normal' | 'bold'
  fontStyle: 'normal' | 'italic'
  underline: boolean
  textAlign: TextAlign
  fill: string
  opacity: number // 0 to 100
  shadow: TextShadowConfig
}

export type TextGraphicObject = {
  id: string
  src: string
  label: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number // 0 to 100
  shadow: TextShadowConfig
}

export type TextTemplateCategoryId = 'text-groups' | 'promation' | 'holiday'

export type TextDraftSettings = {
  fontFamily: string
  fontSize: number
  fontWeight: 'normal' | 'bold'
  fontStyle: 'normal' | 'italic'
  underline: boolean
  textAlign: TextAlign
  fill: string
  opacity: number
  rotation: number
  shadow: TextShadowConfig
}

export type ShapeObject = {
  id: string
  type: ShapeType
  x: number
  y: number
  width: number
  height: number
  rotation: number
  fill: string
  stroke: string
  strokeWidth: number
  strokeStyle: StrokeStyle
}

export type ImageState = {
  src: string
  width: number
  height: number
}

export type FrameCategoryId =
  | 'simple'
  | 'borders'
  | 'shadow'
  | 'polaroid'
  | 'film-edge'
  | 'wooden'
  | 'scenes'
  | 'classy'
  | 'cute'
  | 'funky'

export type FrameStyleId = string

export type FrameSettings = {
  style: FrameStyleId
  color: string
  thickness: number // percentage 1 to 25 of image min dimension
  cornerRadius: number // 0 to 40
  outerSize: number // 0 to 100 (Polaroid outer frame size)
  innerSize: number // 0 to 100 (Polaroid inner mat size)
  polaroidRadius: number // 0 to 100 (Polaroid photo corner radius)
  captionSize: number // 0 to 240 (Polaroid bottom caption height)
  innerColor: string // Polaroid inner border color
  shadowBorderSize: number // 0 to 100
  shadowIntensity: number // 0 to 100
  shadowAngle: number // 0 to 360
  shadowDistance: number // 0 to 30
  shadowColor: string // hex color
  transparentBorder: boolean
}

export type EditorSnapshot = {
  image: ImageState | null
  texts: TextObject[]
  textGraphics: TextGraphicObject[]
  shapes: ShapeObject[]
  adjustments: ImageAdjustments
  filter: FilterSettings
  frame: FrameSettings
}

export type EditorTab = 'crop' | 'adjust' | 'filters' | 'frames' | 'text' | 'shapes'

export type CropTargetSize = {
  id: string
  label: string
  width: number
  height: number
}

export type CropRegion = {
  x: number
  y: number
  width: number
  height: number
}

export type ExportFormat = 'png' | 'jpeg' | 'webp'

export const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  exposure: 0,
  temperature: 0,
  tint: 0,
  highlights: 0,
  shadows: 0,
  sharpness: 0,
  detail: 0,
  gradation: 0,
  grainIntensity: 0,
  grainRoughness: 50,
  vignette: 0,
  blur: 0,
  opacity: 100,
  invert: false,
  straighten: 0,
}

export const DEFAULT_FILTER: FilterSettings = {
  preset: 'none',
  intensity: 100,
}

export const DEFAULT_TEXT_SHADOW: TextShadowConfig = {
  enabled: false,
  color: '#000000',
  blur: 6,
  offsetX: 2,
  offsetY: 2,
}

export const DEFAULT_TEXT_DRAFT: TextDraftSettings = {
  fontFamily: 'Inter, sans-serif',
  fontSize: 36,
  fontWeight: 'normal',
  fontStyle: 'normal',
  underline: false,
  textAlign: 'left',
  fill: '#ffffff',
  opacity: 100,
  rotation: 0,
  shadow: { ...DEFAULT_TEXT_SHADOW },
}

export const DEFAULT_FRAME: FrameSettings = {
  style: 'none',
  color: '#ffffff',
  thickness: 2,
  cornerRadius: 12,
  outerSize: 15,
  innerSize: 10,
  polaroidRadius: 0,
  captionSize: 120,
  innerColor: '#d1d5db',
  shadowBorderSize: 14,
  shadowIntensity: 30,
  shadowAngle: 90,
  shadowDistance: 4,
  shadowColor: '#000000',
  transparentBorder: false,
}
