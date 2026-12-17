import {
  ClipOp,
  ImageFormat,
  PaintStyle,
  Skia,
  StrokeCap,
  StrokeJoin,
  TileMode,
  matchFont,
  type SkSVG,
} from '@shopify/react-native-skia'
import { File, Paths } from 'expo-file-system'
import { Platform } from 'react-native'
import { getCropShapeSvgPath } from '@/lib/cropShapes'
import { getFrameOptionById } from '@/lib/imageProcessing/framesCatalog'
import { buildSkiaColorMatrix } from '@/lib/imageProcessing/skiaColorMatrix'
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
  ShapeObject,
  TextObject,
} from '@/types/editor'

type ExportParams = {
  image: ImageState
  adjustments: ImageAdjustments
  filter: FilterSettings
  frame: FrameSettings
  frameSvg?: SkSVG | null
  shapes: ShapeObject[]
  texts: TextObject[]
  format: ExportFormat
}

export async function exportFullResComposition({
  image,
  adjustments,
  filter,
  frame,
  frameSvg,
  shapes,
  texts,
  format,
}: ExportParams): Promise<string | null> {
  const data = await Skia.Data.fromURI(image.src)
  const skImage = Skia.Image.MakeImageFromEncoded(data)
  if (!skImage) return null

  const imgW = image.width
  const imgH = image.height
  const hasFrame = frame.style !== 'none'
  const isPolaroid = hasFrame && frame.style.startsWith('polaroid')
  const isShadow = hasFrame && frame.style.startsWith('shadow')

  const pad = hasFrame
    ? isPolaroid
      ? Math.round((Math.min(imgW, imgH) * frame.outerSize) / 100)
      : isShadow
        ? Math.round((Math.min(imgW, imgH) * frame.shadowBorderSize) / 100)
        : Math.round((Math.min(imgW, imgH) * frame.thickness) / 100)
    : 0
  const bottomExtra = isPolaroid ? Math.round((imgH * frame.captionSize) / 1000) : 0

  const outW = imgW + pad * 2
  const outH = imgH + pad * 2 + bottomExtra

  const surface = Skia.Surface.MakeOffscreen(outW, outH)
  if (!surface) return null
  const canvas = surface.getCanvas()

  // 1. Frame background
  const frameOpt = getFrameOptionById(frame.style)
  const isFilm = hasFrame && frame.style.startsWith('film')
  if (hasFrame && !(isShadow && frame.transparentBorder)) {
    const framePaint = Skia.Paint()
    framePaint.setColor(Skia.Color(frame.color))
    if (frameOpt?.previewKind === 'gradient') {
      const shader = Skia.Shader.MakeLinearGradient(
        { x: 0, y: 0 },
        { x: outW, y: outH },
        [Skia.Color(frame.color), Skia.Color(frameOpt.accentColor ?? '#0ea5e9')],
        null,
        TileMode.Clamp,
      )
      framePaint.setShader(shader)
    }
    const r = isPolaroid ? frame.polaroidRadius : frame.cornerRadius
    const rrect = Skia.RRectXY(Skia.XYWHRect(0, 0, outW, outH), r, r)
    canvas.drawRRect(rrect, framePaint)

    if (isPolaroid && frame.innerSize > 0) {
      const innerPad = Math.round((frame.innerSize * Math.min(imgW, imgH)) / 1000)
      const innerPaint = Skia.Paint()
      innerPaint.setColor(Skia.Color(frame.innerColor))
      canvas.drawRect(
        Skia.XYWHRect(pad - innerPad, pad - innerPad, imgW + innerPad * 2, imgH + innerPad * 2),
        innerPaint,
      )
    }

    if ((frameOpt?.previewKind === 'double' || frameOpt?.previewKind === 'dashed') && pad > 4) {
      const borderPaint = Skia.Paint()
      borderPaint.setColor(Skia.Color(frameOpt.accentColor ?? '#0f172a'))
      borderPaint.setStyle(PaintStyle.Stroke)
      borderPaint.setStrokeWidth(Math.max(2, pad * 0.1))
      if (frameOpt.previewKind === 'dashed') {
        borderPaint.setPathEffect(Skia.PathEffect.MakeDash([16, 10], 0))
      }
      const br = Math.max(0, r - 4)
      canvas.drawRRect(
        Skia.RRectXY(Skia.XYWHRect(pad * 0.45, pad * 0.45, outW - pad * 0.9, outH - pad * 0.9), br, br),
        borderPaint,
      )
    }

    if (isFilm && pad >= 8) {
      const holePaint = Skia.Paint()
      holePaint.setColor(Skia.Color('#f8fafc'))
      const holeW = Math.max(8, pad * 0.45)
      const holeH = pad * 0.5
      const stepX = outW / 8
      for (let i = 0; i < 8; i++) {
        const hx = stepX * i + stepX * 0.28
        canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(hx, pad * 0.25, holeW, holeH), 3, 3), holePaint)
        canvas.drawRRect(
          Skia.RRectXY(Skia.XYWHRect(hx, outH - pad * 0.75, holeW, holeH), 3, 3),
          holePaint,
        )
      }
    }
  }

  // 2. Photo with ColorMatrix, Blur & Straighten
  canvas.save()
  const cx = pad + imgW / 2
  const cy = pad + imgH / 2
  canvas.translate(cx, cy)
  canvas.rotate(adjustments.straighten, 0, 0)
  canvas.translate(-cx, -cy)

  const imgPaint = Skia.Paint()
  const matrix = buildSkiaColorMatrix(adjustments, filter)
  imgPaint.setColorFilter(Skia.ColorFilter.MakeMatrix(matrix))
  if (adjustments.blur > 0) {
    imgPaint.setImageFilter(
      Skia.ImageFilter.MakeBlur(adjustments.blur, adjustments.blur, TileMode.Clamp, null),
    )
  }

  canvas.drawImageRect(
    skImage,
    Skia.XYWHRect(0, 0, skImage.width(), skImage.height()),
    Skia.XYWHRect(pad, pad, imgW, imgH),
    imgPaint,
  )

  // Vignette
  if (adjustments.vignette > 0) {
    const vigPaint = Skia.Paint()
    const radius = Math.max(imgW, imgH) * 0.72
    const vigShader = Skia.Shader.MakeRadialGradient(
      { x: cx, y: cy },
      radius,
      [
        Skia.Color('rgba(0,0,0,0)'),
        Skia.Color(`rgba(0,0,0,${(adjustments.vignette / 100) * 0.78})`),
      ],
      null,
      TileMode.Clamp,
    )
    vigPaint.setShader(vigShader)
    canvas.drawRect(Skia.XYWHRect(pad, pad, imgW, imgH), vigPaint)
  }
  canvas.restore()

  // 2b. SVG Frame Overlay
  if (hasFrame && frameSvg) {
    canvas.save()
    canvas.drawSvg(frameSvg, outW, outH)
    canvas.restore()
  }

  // 3. Shapes
  for (const shape of shapes) {
    const sx = pad + shape.x
    const sy = pad + shape.y
    const svgStr = getShapeSvgPath(shape.type, shape.width, shape.height, sx, sy)
    const skPath = Skia.Path.MakeFromSVGString(svgStr)
    if (!skPath) continue

    canvas.save()
    const scx = sx + shape.width / 2
    const scy = sy + shape.height / 2
    canvas.translate(scx, scy)
    canvas.rotate(shape.rotation, 0, 0)
    canvas.translate(-scx, -scy)

    if (shape.fill !== 'transparent') {
      const fillPaint = Skia.Paint()
      fillPaint.setColor(Skia.Color(shape.fill))
      fillPaint.setStyle(PaintStyle.Fill)
      canvas.drawPath(skPath, fillPaint)
    }

    if (shape.strokeWidth > 0 && shape.stroke !== 'transparent') {
      const strokePaint = Skia.Paint()
      strokePaint.setColor(Skia.Color(shape.stroke))
      strokePaint.setStyle(PaintStyle.Stroke)
      strokePaint.setStrokeWidth(shape.strokeWidth)
      strokePaint.setStrokeCap(StrokeCap.Round)
      strokePaint.setStrokeJoin(StrokeJoin.Round)
      const dash = getStrokeDashArray(shape.strokeStyle, shape.strokeWidth)
      if (dash) {
        strokePaint.setPathEffect(Skia.PathEffect.MakeDash(dash, 0))
      }
      canvas.drawPath(skPath, strokePaint)
    }
    canvas.restore()
  }

  // 4. Texts
  const baseFontFamily = Platform.select({ ios: 'Helvetica', default: 'sans-serif' })
  for (const t of texts) {
    const font = matchFont({
      fontFamily: t.fontFamily || baseFontFamily,
      fontSize: t.fontSize,
      fontStyle: t.fontStyle === 'italic' ? 'italic' : 'normal',
      fontWeight: t.fontWeight === 'bold' ? 'bold' : 'normal',
    })
    const tx = pad + t.x
    const ty = pad + t.y + t.fontSize

    canvas.save()
    const tcx = tx + t.width / 2
    const tcy = ty - t.fontSize / 2
    canvas.translate(tcx, tcy)
    canvas.rotate(t.rotation, 0, 0)
    canvas.translate(-tcx, -tcy)

    const textPaint = Skia.Paint()
    textPaint.setColor(Skia.Color(t.fill))
    textPaint.setAlphaf(t.opacity / 100)
    if (t.shadow.enabled) {
      textPaint.setImageFilter(
        Skia.ImageFilter.MakeDropShadow(
          t.shadow.offsetX,
          t.shadow.offsetY,
          t.shadow.blur,
          t.shadow.blur,
          Skia.Color(t.shadow.color),
          null,
        ),
      )
    }
    canvas.drawText(t.text, tx, ty, textPaint, font)
    if (t.underline) {
      const linePaint = Skia.Paint()
      linePaint.setColor(Skia.Color(t.fill))
      linePaint.setAlphaf(t.opacity / 100)
      linePaint.setStrokeWidth(Math.max(2, t.fontSize * 0.07))
      const lineEnd = tx + Math.min(t.width, t.text.length * t.fontSize * 0.55)
      canvas.drawLine(tx, ty + 4, lineEnd, ty + 4, linePaint)
    }
    canvas.restore()
  }

  const snapshot = surface.makeImageSnapshot()
  const skFmt = format === 'jpeg' ? ImageFormat.JPEG : ImageFormat.PNG
  return snapshot.encodeToBase64(skFmt, 92)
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
