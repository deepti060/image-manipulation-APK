import {
  BlendMode,
  ClipOp,
  ImageFormat,
  PaintStyle,
  Skia,
  StrokeCap,
  StrokeJoin,
  TileMode,
  matchFont,
  type SkCanvas,
  type SkImage,
  type SkPicture,
} from '@shopify/react-native-skia'
import { File, Paths } from 'expo-file-system'
import { Platform } from 'react-native'
import { getCropShapeSvgPath } from '@/lib/cropShapes'
import { getFilterRecipe } from '@/lib/imageProcessing/filters'
import { buildSkiaColorMatrix } from '@/lib/imageProcessing/skiaColorMatrix'
import {
  buildSkiaImageFilter,
  createGrainShader,
  drawMosaicStrokesOnCanvas,
} from '@/lib/imageProcessing/skiaEffects'
import { drawFramedPhotoSkia } from '@/lib/imageProcessing/skiaFrames'
import { getShapeSvgPath, getStrokeDashArray } from '@/lib/shapes'
import type {
  CropRegion,
  CropShapeType,
  CropTargetSize,
  ExportFormat,
  FilterSettings,
  FrameSettings,
  ImageAdjustments,
  ImageState,
  MosaicPattern,
  MosaicStroke,
  ShapeObject,
  TextGraphicObject,
  TextObject,
} from '@/types/editor'

const svgGraphicCache = new Map<string, ReturnType<typeof Skia.SVG.MakeFromString>>()

function getCachedGraphicSvg(xml: string) {
  let cached = svgGraphicCache.get(xml)
  if (cached === undefined) {
    cached = Skia.SVG.MakeFromString(xml)
    svgGraphicCache.set(xml, cached)
  }
  return cached
}

function resolvePlatformFontFamily(raw: string | undefined): string {
  const fallback = Platform.select({ ios: 'Helvetica', default: 'sans-serif' }) ?? 'sans-serif'
  if (!raw) return fallback
  const lower = raw.toLowerCase()
  if (lower.includes('mono') || lower.includes('courier')) {
    return Platform.select({ ios: 'Courier New', default: 'monospace' }) ?? 'monospace'
  }
  if (
    lower.includes('serif') ||
    lower.includes('georgia') ||
    lower.includes('times') ||
    lower.includes('playfair') ||
    lower.includes('cinzel') ||
    lower.includes('lora') ||
    lower.includes('merriweather') ||
    lower.includes('marcellus') ||
    lower.includes('abril')
  ) {
    return Platform.select({ ios: 'Georgia', default: 'serif' }) ?? 'serif'
  }
  if (
    lower.includes('cursive') ||
    lower.includes('vibes') ||
    lower.includes('pacifico') ||
    lower.includes('lobster') ||
    lower.includes('dancing') ||
    lower.includes('caveat') ||
    lower.includes('sacramento') ||
    lower.includes('comic')
  ) {
    return Platform.select({ ios: 'Snell Roundhand', default: 'cursive' }) ?? 'cursive'
  }
  if (lower.includes('impact') || lower.includes('bebas') || lower.includes('oswald') || lower.includes('anton')) {
    return Platform.select({ ios: 'Helvetica Neue', default: 'sans-serif-condensed' }) ?? fallback
  }
  return fallback
}

export type CompositionRenderParams = {
  skImage: SkImage
  width: number
  height: number
  adjustments: ImageAdjustments
  filter: FilterSettings
  frame: FrameSettings
  shapes: ShapeObject[]
  texts: TextObject[]
  textGraphics?: TextGraphicObject[]
  mosaicStrokes?: MosaicStroke[]
  mosaicPattern?: MosaicPattern
  mosaicIntensity?: number
  isComparing?: boolean
}

export function drawCompositionOnCanvas(
  canvas: SkCanvas,
  {
    skImage,
    width,
    height,
    adjustments,
    filter,
    frame,
    shapes,
    texts,
    textGraphics = [],
    mosaicStrokes = [],
    mosaicPattern = 'square',
    mosaicIntensity = 50,
    isComparing = false,
  }: CompositionRenderParams,
) {
  const effectiveFrame = isComparing ? { ...frame, style: 'none' } : frame

  const drawPhoto = (dx: number, dy: number, dw: number, dh: number) => {
    canvas.save()
    canvas.clipRect(Skia.XYWHRect(dx, dy, dw, dh), ClipOp.Intersect, true)

    const cx = dx + dw / 2
    const cy = dy + dh / 2
    if (!isComparing && Math.abs(adjustments.straighten) >= 0.01) {
      const rad = (Math.abs(adjustments.straighten) * Math.PI) / 180
      const cos = Math.cos(rad)
      const sin = Math.sin(rad)
      const coverScale = Math.max(
        (dw * cos + dh * sin) / Math.max(1, dw),
        (dw * sin + dh * cos) / Math.max(1, dh),
      )
      canvas.translate(cx, cy)
      canvas.rotate(adjustments.straighten, 0, 0)
      canvas.scale(coverScale, coverScale)
      canvas.translate(-cx, -cy)
    }

    const imgPaint = Skia.Paint()
    if (!isComparing) {
      const matrix = buildSkiaColorMatrix(adjustments, filter)
      imgPaint.setColorFilter(Skia.ColorFilter.MakeMatrix(matrix))
      const imgFilter = buildSkiaImageFilter(adjustments)
      if (imgFilter) {
        imgPaint.setImageFilter(imgFilter)
      }
    }

    canvas.drawImageRect(
      skImage,
      Skia.XYWHRect(0, 0, skImage.width(), skImage.height()),
      Skia.XYWHRect(dx, dy, dw, dh),
      imgPaint,
    )

    // Unbaked Mosaic Brush strokes
    if (!isComparing && mosaicStrokes.length > 0) {
      const sx = dw / Math.max(1, width)
      const sy = dh / Math.max(1, height)
      canvas.save()
      canvas.scale(sx, sy)
      drawMosaicStrokesOnCanvas(
        canvas,
        skImage,
        mosaicStrokes,
        mosaicPattern,
        mosaicIntensity,
        dx / sx,
        dy / sy,
        width,
        height,
        1,
      )
      canvas.restore()
    }

    // Film Grain overlay
    if (!isComparing && adjustments.grainIntensity > 0) {
      const grainShader = createGrainShader(
        dw,
        dh,
        adjustments.grainIntensity,
        adjustments.grainRoughness,
      )
      if (grainShader) {
        const gPaint = Skia.Paint()
        gPaint.setShader(grainShader)
        gPaint.setBlendMode(BlendMode.Overlay)
        canvas.save()
        canvas.translate(dx, dy)
        canvas.drawRect(Skia.XYWHRect(0, 0, dw, dh), gPaint)
        canvas.restore()
      }
    }

    // Vignette (adjustment vignette + active filter preset vignette)
    if (!isComparing) {
      const recipe = filter.preset !== 'none' && filter.intensity > 0 ? getFilterRecipe(filter.preset) : null
      const filterVig = recipe?.vignette ? recipe.vignette * (filter.intensity / 100) * 100 : 0
      const totalVig = Math.min(100, adjustments.vignette + filterVig)
      if (totalVig > 0) {
        const vigPaint = Skia.Paint()
        const radius = Math.max(dw, dh) * 0.72
        vigPaint.setShader(
          Skia.Shader.MakeRadialGradient(
            { x: cx, y: cy },
            radius,
            [
              Skia.Color('rgba(0,0,0,0)'),
              Skia.Color(`rgba(0,0,0,${(totalVig / 100) * 0.78})`),
            ],
            [0.25, 1],
            TileMode.Clamp,
          ),
        )
        canvas.drawRect(Skia.XYWHRect(dx, dy, dw, dh), vigPaint)
      }
    }

    canvas.restore()
  }

  drawFramedPhotoSkia(canvas, width, height, effectiveFrame, drawPhoto)

  if (isComparing) return

  // Shapes
  for (const shape of shapes) {
    const svgStr = getShapeSvgPath(shape.type, shape.width, shape.height, shape.x, shape.y)
    const skPath = Skia.Path.MakeFromSVGString(svgStr)
    if (!skPath) continue

    canvas.save()
    const scx = shape.x + shape.width / 2
    const scy = shape.y + shape.height / 2
    canvas.translate(scx, scy)
    canvas.rotate(shape.rotation, 0, 0)
    canvas.translate(-scx, -scy)

    if (shape.fill !== 'transparent') {
      const fillPaint = Skia.Paint()
      fillPaint.setColor(Skia.Color(shape.fill))
      fillPaint.setStyle(PaintStyle.Fill)
      fillPaint.setAntiAlias(true)
      canvas.drawPath(skPath, fillPaint)
    }

    if (shape.strokeWidth > 0 && shape.stroke !== 'transparent') {
      const strokePaint = Skia.Paint()
      strokePaint.setColor(Skia.Color(shape.stroke))
      strokePaint.setStyle(PaintStyle.Stroke)
      strokePaint.setStrokeWidth(shape.strokeWidth)
      strokePaint.setStrokeCap(StrokeCap.Round)
      strokePaint.setStrokeJoin(StrokeJoin.Round)
      strokePaint.setAntiAlias(true)
      const dash = getStrokeDashArray(shape.strokeStyle, shape.strokeWidth)
      if (dash) {
        strokePaint.setPathEffect(Skia.PathEffect.MakeDash(dash, 0))
      }
      canvas.drawPath(skPath, strokePaint)
    }
    canvas.restore()
  }

  // Text Graphics (template decorative backgrounds)
  for (const g of textGraphics) {
    const skSvg = getCachedGraphicSvg(g.src)
    if (!skSvg) continue
    canvas.save()
    const gcx = g.x + g.width / 2
    const gcy = g.y + g.height / 2
    canvas.translate(gcx, gcy)
    canvas.rotate(g.rotation, 0, 0)
    canvas.translate(-gcx, -gcy)

    const layerPaint = Skia.Paint()
    layerPaint.setAlphaf((g.opacity ?? 100) / 100)
    if (g.shadow?.enabled) {
      layerPaint.setImageFilter(
        Skia.ImageFilter.MakeDropShadow(
          g.shadow.offsetX,
          g.shadow.offsetY,
          g.shadow.blur * 0.5,
          g.shadow.blur * 0.5,
          Skia.Color(g.shadow.color),
          null,
        ),
      )
    }
    canvas.saveLayer(layerPaint)
    canvas.translate(g.x, g.y)
    canvas.drawSvg(skSvg, g.width, g.height)
    canvas.restore()
    canvas.restore()
  }

  // Texts (supporting font family, bold/italic, underline, textAlign, shadow)
  for (const t of texts) {
    const fontFamilyClean = resolvePlatformFontFamily(t.fontFamily)
    const font = matchFont({
      fontFamily: fontFamilyClean,
      fontSize: t.fontSize,
      fontStyle: t.fontStyle === 'italic' ? 'italic' : 'normal',
      fontWeight: t.fontWeight === 'bold' ? 'bold' : 'normal',
    })

    const measuredW = font.measureText(t.text || ' ').width
    const boxW = Math.max(t.width, measuredW)
    let textX = t.x
    if (t.textAlign === 'center') {
      textX = t.x + (t.width - measuredW) / 2
    } else if (t.textAlign === 'right') {
      textX = t.x + (t.width - measuredW)
    }
    const textY = t.y + t.fontSize

    canvas.save()
    const tcx = t.x + boxW / 2
    const tcy = t.y + t.fontSize * 0.6
    canvas.translate(tcx, tcy)
    canvas.rotate(t.rotation, 0, 0)
    canvas.translate(-tcx, -tcy)

    const textPaint = Skia.Paint()
    textPaint.setColor(Skia.Color(t.fill))
    textPaint.setAlphaf(t.opacity / 100)
    textPaint.setAntiAlias(true)
    if (t.shadow.enabled) {
      textPaint.setImageFilter(
        Skia.ImageFilter.MakeDropShadow(
          t.shadow.offsetX,
          t.shadow.offsetY,
          t.shadow.blur * 0.5,
          t.shadow.blur * 0.5,
          Skia.Color(t.shadow.color),
          null,
        ),
      )
    }
    canvas.drawText(t.text, textX, textY, textPaint, font)

    if (t.underline && t.text.length > 0) {
      const linePaint = Skia.Paint()
      linePaint.setColor(Skia.Color(t.fill))
      linePaint.setAlphaf(t.opacity / 100)
      linePaint.setStrokeWidth(Math.max(2, t.fontSize * 0.07))
      canvas.drawLine(textX, textY + 4, textX + measuredW, textY + 4, linePaint)
    }
    canvas.restore()
  }
}

export function buildCompositionPicture(params: CompositionRenderParams): SkPicture {
  const recorder = Skia.PictureRecorder()
  const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, params.width, params.height))
  drawCompositionOnCanvas(canvas, params)
  return recorder.finishRecordingAsPicture()
}

type ExportParams = {
  image: ImageState
  adjustments: ImageAdjustments
  filter: FilterSettings
  frame: FrameSettings
  shapes: ShapeObject[]
  texts: TextObject[]
  textGraphics?: TextGraphicObject[]
  mosaicStrokes?: MosaicStroke[]
  mosaicPattern?: MosaicPattern
  mosaicIntensity?: number
  format: ExportFormat
}

export async function exportFullResComposition({
  image,
  adjustments,
  filter,
  frame,
  shapes,
  texts,
  textGraphics = [],
  mosaicStrokes = [],
  mosaicPattern = 'square',
  mosaicIntensity = 50,
  format,
}: ExportParams): Promise<string | null> {
  const data = await Skia.Data.fromURI(image.src)
  const skImage = Skia.Image.MakeImageFromEncoded(data)
  if (!skImage) return null

  const surface = Skia.Surface.MakeOffscreen(image.width, image.height)
  if (!surface) return null
  const canvas = surface.getCanvas()
  canvas.clear(Skia.Color('rgba(0,0,0,0)'))

  drawCompositionOnCanvas(canvas, {
    skImage,
    width: image.width,
    height: image.height,
    adjustments,
    filter,
    frame,
    shapes,
    texts,
    textGraphics,
    mosaicStrokes,
    mosaicPattern,
    mosaicIntensity,
    isComparing: false,
  })

  const snapshot = surface.makeImageSnapshot()
  const skFmt =
    format === 'jpeg'
      ? ImageFormat.JPEG
      : format === 'webp'
        ? ImageFormat.WEBP
        : ImageFormat.PNG
  return snapshot.encodeToBase64(skFmt, 92)
}

export async function bakeEffectsToFile(
  image: ImageState,
  adjustments: ImageAdjustments,
  filter: FilterSettings,
  frame: FrameSettings,
): Promise<ImageState | null> {
  const data = await Skia.Data.fromURI(image.src)
  const skImage = Skia.Image.MakeImageFromEncoded(data)
  if (!skImage) return null

  const surface = Skia.Surface.MakeOffscreen(image.width, image.height)
  if (!surface) return null
  const canvas = surface.getCanvas()
  canvas.clear(Skia.Color('rgba(0,0,0,0)'))

  drawCompositionOnCanvas(canvas, {
    skImage,
    width: image.width,
    height: image.height,
    adjustments,
    filter,
    frame,
    shapes: [],
    texts: [],
    isComparing: false,
  })

  const snapshot = surface.makeImageSnapshot()
  const base64 = snapshot.encodeToBase64(ImageFormat.PNG, 100)
  const file = new File(Paths.cache, `pixora-baked-${Date.now()}.png`)
  file.write(base64, { encoding: 'base64' })
  return { src: file.uri, width: image.width, height: image.height }
}

export async function cropImageByShapeSkia(
  image: ImageState,
  cropRegion: CropRegion,
  cropShape: CropShapeType,
  cornerRadius: number,
  targetSize: CropTargetSize | null,
): Promise<ImageState | null> {
  const data = await Skia.Data.fromURI(image.src)
  const skImage = Skia.Image.MakeImageFromEncoded(data)
  if (!skImage) return null

  const sx = Math.max(0, Math.min(image.width - 1, Math.round(cropRegion.x)))
  const sy = Math.max(0, Math.min(image.height - 1, Math.round(cropRegion.y)))
  const sw = Math.max(1, Math.min(image.width - sx, Math.round(cropRegion.width)))
  const sh = Math.max(1, Math.min(image.height - sy, Math.round(cropRegion.height)))

  const outW = targetSize ? targetSize.width : sw
  const outH = targetSize ? targetSize.height : sh

  const surface = Skia.Surface.MakeOffscreen(outW, outH)
  if (!surface) return null
  const canvas = surface.getCanvas()
  canvas.clear(Skia.Color('rgba(0,0,0,0)'))

  const svgPath = getCropShapeSvgPath(cropShape, 0, 0, outW, outH, cornerRadius)
  const skPath = Skia.Path.MakeFromSVGString(svgPath)
  if (skPath) {
    canvas.clipPath(skPath, ClipOp.Intersect, true)
  }

  const paint = Skia.Paint()
  canvas.drawImageRect(
    skImage,
    Skia.XYWHRect(sx, sy, sw, sh),
    Skia.XYWHRect(0, 0, outW, outH),
    paint,
  )

  const snapshot = surface.makeImageSnapshot()
  const base64 = snapshot.encodeToBase64(ImageFormat.PNG, 100)
  const file = new File(Paths.cache, `pixora-crop-${Date.now()}.png`)
  file.write(base64, { encoding: 'base64' })
  return { src: file.uri, width: outW, height: outH }
}
