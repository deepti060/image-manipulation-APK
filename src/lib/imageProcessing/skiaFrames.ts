import {
  ClipOp,
  PaintStyle,
  Skia,
  StrokeCap,
  TileMode,
  type SkCanvas,
  type SkImage,
} from '@shopify/react-native-skia'
import { FRAME_SVG_XML } from '@/lib/frameSvgXml'
import { getFrameOption, type SvgFrameConfig } from '@/lib/imageProcessing/framesCatalog'
import { createSvgTintShader } from '@/lib/imageProcessing/skiaEffects'
import type { FrameSettings } from '@/types/editor'

const svgImageCache = new Map<string, SkImage>()

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim()
  let r = 0
  let g = 0
  let b = 0
  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16) || 0
    g = parseInt(clean[1] + clean[1], 16) || 0
    b = parseInt(clean[2] + clean[2], 16) || 0
  } else if (clean.length >= 6) {
    r = parseInt(clean.slice(0, 2), 16) || 0
    g = parseInt(clean.slice(2, 4), 16) || 0
    b = parseInt(clean.slice(4, 6), 16) || 0
  }
  return `rgba(${r},${g},${b},${alpha})`
}

function getContrastLineColor(hex: string): string {
  const clean = hex.replace('#', '').trim()
  if (clean.length < 6) return '#0f172a'
  const r = parseInt(clean.slice(0, 2), 16) || 0
  const g = parseInt(clean.slice(2, 4), 16) || 0
  const b = parseInt(clean.slice(4, 6), 16) || 0
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return lum < 0.45 ? '#f8fafc' : '#0f172a'
}

export function getOrRenderSvgFrameImage(svgPath: string, cfg: SvgFrameConfig): SkImage | null {
  const key = `${svgPath}::${cfg.mode}::${cfg.stripHex ?? ''}::${cfg.patchScallopEyelet ? 1 : 0}`
  const existing = svgImageCache.get(key)
  if (existing) return existing

  let svgText = FRAME_SVG_XML[svgPath]
  if (!svgText) return null

  if (cfg.mode === 'overlay') {
    if (cfg.stripHex) {
      const escaped = cfg.stripHex.replace('#', '\\#')
      svgText = svgText.replace(new RegExp(`fill="${escaped}"`, 'gi'), 'fill="none"')
    }
    if (cfg.patchScallopEyelet) {
      svgText = svgText.replace(
        '<rect width="400" height="400" fill="#F2ECE6" />',
        '<path fill-rule="evenodd" d="M0 0 H400 V400 H0 Z M48 48 V352 H352 V48 Z" fill="#F2ECE6" />',
      )
      svgText = svgText.replace(
        '<rect x="48" y="48" width="304" height="304" fill="#2A2B2E" />',
        '',
      )
    }
  }

  const skSvg = Skia.SVG.MakeFromString(svgText)
  if (!skSvg) return null

  const size = 1000
  const surface = Skia.Surface.MakeOffscreen(size, size)
  if (!surface) return null
  const c = surface.getCanvas()
  c.clear(Skia.Color('rgba(0,0,0,0)'))
  c.drawSvg(skSvg, size, size)
  const img = surface.makeImageSnapshot()
  svgImageCache.set(key, img)
  return img
}

function drawNineSliceSvgFrameSkia(
  canvas: SkCanvas,
  srcImage: SkImage,
  w: number,
  h: number,
  cornerDest: number,
  cfg: SvgFrameConfig,
  tintPaint: ReturnType<typeof Skia.Paint>,
) {
  const sw = srcImage.width()
  const sh = srcImage.height()
  const slice = cfg.sliceInset ?? cfg.windowInset
  const sL = Math.max(1, Math.round(slice * sw))
  const sT = Math.max(1, Math.round(slice * sh))
  const sR = sw - sL
  const sB = sh - sT
  const sMidW = Math.max(1, sR - sL)
  const sMidH = Math.max(1, sB - sT)

  const dL = cornerDest
  const dT = cornerDest
  const dR = w - cornerDest
  const dB = h - cornerDest
  const dMidW = Math.max(0, dR - dL)
  const dMidH = Math.max(0, dB - dT)

  // Four 1:1 corners
  canvas.drawImageRect(srcImage, Skia.XYWHRect(0, 0, sL, sT), Skia.XYWHRect(0, 0, dL, dT), tintPaint)
  canvas.drawImageRect(srcImage, Skia.XYWHRect(sR, 0, sL, sT), Skia.XYWHRect(dR, 0, dL, dT), tintPaint)
  canvas.drawImageRect(srcImage, Skia.XYWHRect(0, sB, sL, sT), Skia.XYWHRect(0, dB, dL, dT), tintPaint)
  canvas.drawImageRect(srcImage, Skia.XYWHRect(sR, sB, sL, sT), Skia.XYWHRect(dR, dB, dL, dT), tintPaint)

  if (cfg.sliceMode === 'stretch') {
    if (dMidW > 0) {
      canvas.drawImageRect(srcImage, Skia.XYWHRect(sL, 0, sMidW, sT), Skia.XYWHRect(dL, 0, dMidW, dT), tintPaint)
      canvas.drawImageRect(srcImage, Skia.XYWHRect(sL, sB, sMidW, sT), Skia.XYWHRect(dL, dB, dMidW, dT), tintPaint)
    }
    if (dMidH > 0) {
      canvas.drawImageRect(srcImage, Skia.XYWHRect(0, sT, sL, sMidH), Skia.XYWHRect(0, dT, dL, dMidH), tintPaint)
      canvas.drawImageRect(srcImage, Skia.XYWHRect(sR, sT, sL, sMidH), Skia.XYWHRect(dR, dT, dL, dMidH), tintPaint)
    }
    return
  }

  const scale = cornerDest / sL
  if (dMidW > 0) {
    const idealTileW = Math.max(4, sMidW * scale)
    const countX = Math.max(1, Math.round(dMidW / idealTileW))
    for (let i = 0; i < countX; i++) {
      const x0 = dL + Math.round((i * dMidW) / countX)
      const x1 = dL + Math.round(((i + 1) * dMidW) / countX)
      const tileW = Math.max(1, x1 - x0)
      canvas.drawImageRect(srcImage, Skia.XYWHRect(sL, 0, sMidW, sT), Skia.XYWHRect(x0, 0, tileW, dT), tintPaint)
      canvas.drawImageRect(srcImage, Skia.XYWHRect(sL, sB, sMidW, sT), Skia.XYWHRect(x0, dB, tileW, dT), tintPaint)
    }
  }

  if (dMidH > 0) {
    const idealTileH = Math.max(4, sMidH * scale)
    const countY = Math.max(1, Math.round(dMidH / idealTileH))
    for (let i = 0; i < countY; i++) {
      const y0 = dT + Math.round((i * dMidH) / countY)
      const y1 = dT + Math.round(((i + 1) * dMidH) / countY)
      const tileH = Math.max(1, y1 - y0)
      canvas.drawImageRect(srcImage, Skia.XYWHRect(0, sT, sL, sMidH), Skia.XYWHRect(0, y0, dL, tileH), tintPaint)
      canvas.drawImageRect(srcImage, Skia.XYWHRect(sR, sT, sL, sMidH), Skia.XYWHRect(dR, y0, dL, tileH), tintPaint)
    }
  }
}

function buildScallopSkPath(x: number, y: number, w: number, h: number, bump: number) {
  const path = Skia.PathBuilder.Make()
  const countX = Math.max(4, Math.round(w / (bump * 2)))
  const countY = Math.max(4, Math.round(h / (bump * 2)))
  const stepX = w / countX
  const stepY = h / countY

  path.moveTo(x, y)
  for (let i = 0; i < countX; i++) {
    const x1 = x + i * stepX
    const x2 = x1 + stepX
    path.quadTo((x1 + x2) / 2, y + bump * 0.75, x2, y)
  }
  for (let i = 0; i < countY; i++) {
    const y1 = y + i * stepY
    const y2 = y1 + stepY
    path.quadTo(x + w - bump * 0.75, (y1 + y2) / 2, x + w, y2)
  }
  for (let i = countX; i > 0; i--) {
    const x1 = x + i * stepX
    const x2 = x1 - stepX
    path.quadTo((x1 + x2) / 2, y + h - bump * 0.75, x2, y + h)
  }
  for (let i = countY; i > 0; i--) {
    const y1 = y + i * stepY
    const y2 = y1 - stepY
    path.quadTo(x + bump * 0.75, (y1 + y2) / 2, x, y2)
  }
  path.close()
  return path.build()
}

function drawPolkaOrHeartSkia(
  canvas: SkCanvas,
  w: number,
  h: number,
  color: string,
  spacing: number,
  radius: number,
  isHeart: boolean,
) {
  const paint = Skia.Paint()
  paint.setColor(Skia.Color(color))
  paint.setAntiAlias(true)
  for (let y = spacing * 0.6; y < h; y += spacing) {
    for (let x = spacing * 0.6; x < w; x += spacing) {
      if (isHeart) {
        const s = radius * 1.35
        const hp = Skia.PathBuilder.Make()
        hp.moveTo(x, y + s * 0.7)
        hp.cubicTo(x - s * 1.4, y - s * 0.2, x - s * 0.7, y - s * 1.2, x, y - s * 0.4)
        hp.cubicTo(x + s * 0.7, y - s * 1.2, x + s * 1.4, y - s * 0.2, x, y + s * 0.7)
        hp.close()
        canvas.drawPath(hp.build(), paint)
      } else {
        canvas.drawCircle(x, y, radius, paint)
      }
    }
  }
}

/**
 * Draws the framed photo onto `canvas` inside `(0, 0, w, h)` using exact web proportions.
 * `drawPhoto(dx, dy, dw, dh)` is invoked to render the already-filtered photo (plus mosaic/vignette).
 */
export function drawFramedPhotoSkia(
  canvas: SkCanvas,
  w: number,
  h: number,
  frame: FrameSettings,
  drawPhoto: (dx: number, dy: number, dw: number, dh: number) => void,
) {
  const style = frame.style
  if (style === 'none') {
    drawPhoto(0, 0, w, h)
    return
  }

  const opt = getFrameOption(style)
  const minDim = Math.min(w, h)
  const rawT = Math.round((frame.thickness / 100) * minDim)
  const baseT = Math.max(1, Math.min(rawT, Math.floor(minDim * 0.35)))
  const lineW = Math.max(1, Math.round(minDim * 0.004))
  const accent = opt?.accentColor ?? getContrastLineColor(frame.color)
  const contrastLine = getContrastLineColor(frame.color)

  // 1. SVG Frames (9-slice cutout or overlay with HSL/solid color tinting)
  if (opt?.svgPath && opt.svgConfig) {
    const baseImg = getOrRenderSvgFrameImage(opt.svgPath, opt.svgConfig)
    if (baseImg) {
      const cfg = opt.svgConfig
      const tintShader = createSvgTintShader(baseImg, opt.defaultColor, frame.color, cfg.tintMode ?? 'hsl')
      const tintPaint = Skia.Paint()
      if (tintShader) {
        // Draw tinted image onto offscreen 1000x1000 so 9-slice sampling uses tinted pixels
        const tintedSurf = Skia.Surface.MakeOffscreen(baseImg.width(), baseImg.height())
        let drawImg = baseImg
        if (tintedSurf) {
          const tc = tintedSurf.getCanvas()
          const tp = Skia.Paint()
          tp.setShader(tintShader)
          tc.drawRect(Skia.XYWHRect(0, 0, baseImg.width(), baseImg.height()), tp)
          drawImg = tintedSurf.makeImageSnapshot()
        }
        const win = Math.max(0.01, cfg.windowInset)
        const slice = Math.max(win, cfg.sliceInset ?? win)
        const rawPad = Math.max(2, Math.round((frame.thickness / 100) * minDim))
        const safePad = Math.min(rawPad, Math.floor(minDim * 0.42))
        const rawCorner = Math.round(safePad * (slice / win))
        const cornerDest = Math.max(2, Math.min(rawCorner, Math.floor(w * 0.48), Math.floor(h * 0.48)))
        const actualPad = slice > win ? Math.max(2, Math.round(cornerDest * (win / slice))) : cornerDest

        if (cfg.mode === 'overlay') {
          const photoInset = Math.round(actualPad * (cfg.photoInsetRatio ?? 1))
          drawPhoto(photoInset, photoInset, Math.max(1, w - photoInset * 2), Math.max(1, h - photoInset * 2))
          drawNineSliceSvgFrameSkia(canvas, drawImg, w, h, cornerDest, cfg, tintPaint)
        } else {
          drawNineSliceSvgFrameSkia(canvas, drawImg, w, h, cornerDest, cfg, tintPaint)
          const cx = actualPad
          const cy = actualPad
          const cw = Math.max(1, w - actualPad * 2)
          const ch = Math.max(1, h - actualPad * 2)
          const r = cfg.rx ? Math.min(cw / 2, ch / 2, (cfg.rx / win) * actualPad) : 0
          canvas.save()
          if (r > 0) {
            canvas.clipRRect(Skia.RRectXY(Skia.XYWHRect(cx, cy, cw, ch), r, r), ClipOp.Intersect, true)
          } else {
            canvas.clipRect(Skia.XYWHRect(cx, cy, cw, ch), ClipOp.Intersect, true)
          }
          drawPhoto(cx, cy, cw, ch)
          canvas.restore()
        }
        return
      } else {
        const win = Math.max(0.01, cfg.windowInset)
        const slice = Math.max(win, cfg.sliceInset ?? win)
        const rawPad = Math.max(2, Math.round((frame.thickness / 100) * minDim))
        const safePad = Math.min(rawPad, Math.floor(minDim * 0.42))
        const rawCorner = Math.round(safePad * (slice / win))
        const cornerDest = Math.max(2, Math.min(rawCorner, Math.floor(w * 0.48), Math.floor(h * 0.48)))
        const actualPad = slice > win ? Math.max(2, Math.round(cornerDest * (win / slice))) : cornerDest

        if (cfg.mode === 'overlay') {
          const photoInset = Math.round(actualPad * (cfg.photoInsetRatio ?? 1))
          drawPhoto(photoInset, photoInset, Math.max(1, w - photoInset * 2), Math.max(1, h - photoInset * 2))
          drawNineSliceSvgFrameSkia(canvas, baseImg, w, h, cornerDest, cfg, tintPaint)
        } else {
          drawNineSliceSvgFrameSkia(canvas, baseImg, w, h, cornerDest, cfg, tintPaint)
          const cx = actualPad
          const cy = actualPad
          const cw = Math.max(1, w - actualPad * 2)
          const ch = Math.max(1, h - actualPad * 2)
          const r = cfg.rx ? Math.min(cw / 2, ch / 2, (cfg.rx / win) * actualPad) : 0
          canvas.save()
          if (r > 0) {
            canvas.clipRRect(Skia.RRectXY(Skia.XYWHRect(cx, cy, cw, ch), r, r), ClipOp.Intersect, true)
          } else {
            canvas.clipRect(Skia.XYWHRect(cx, cy, cw, ch), ClipOp.Intersect, true)
          }
          drawPhoto(cx, cy, cw, ch)
          canvas.restore()
        }
        return
      }
    }
  }

  // 2. Simple & Clean Border Mats
  if (
    style === 'simple-thin' ||
    style === 'solid' ||
    style === 'simple-wide' ||
    style === 'borders-solid' ||
    style === 'simple-inset'
  ) {
    const mult = style === 'simple-thin' ? 0.55 : style === 'simple-wide' ? 1.55 : 1
    const pad = Math.max(1, Math.round(baseT * mult))
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(frame.color))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)
    drawPhoto(pad, pad, Math.max(1, w - pad * 2), Math.max(1, h - pad * 2))
    if (style === 'simple-inset' && pad >= 4) {
      const p = Skia.Paint()
      p.setColor(Skia.Color(contrastLine))
      p.setStyle(PaintStyle.Stroke)
      p.setStrokeWidth(Math.max(1, Math.min(lineW, pad * 0.25)))
      p.setAlphaf(0.45)
      canvas.drawRect(Skia.XYWHRect(pad * 0.65, pad * 0.65, w - pad * 1.3, h - pad * 1.3), p)
    }
    return
  }

  // 3. Rounded Mat / Rounded Shadow
  if (style === 'rounded-mat' || style === 'shadow-rounded') {
    const pad = baseT
    const iw = Math.max(1, w - pad * 2)
    const ih = Math.max(1, h - pad * 2)
    const r = Math.min(iw / 2, ih / 2, Math.max(8, (frame.cornerRadius / 40) * Math.min(iw, ih) * 0.35))
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(frame.color))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)
    if (style === 'shadow-rounded') {
      const shPaint = Skia.Paint()
      shPaint.setColor(Skia.Color('rgba(0,0,0,0.32)'))
      shPaint.setMaskFilter(Skia.MaskFilter.MakeBlur(0, Math.max(6, pad * 0.45), true))
      canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(pad, pad + 3, iw, ih), r, r), shPaint)
    }
    canvas.save()
    canvas.clipRRect(Skia.RRectXY(Skia.XYWHRect(pad, pad, iw, ih), r, r), ClipOp.Intersect, true)
    drawPhoto(pad, pad, iw, ih)
    canvas.restore()
    return
  }

  // 4. Oval Mat
  if (style === 'simple-oval') {
    const pad = Math.max(2, Math.round(baseT * 1.15))
    const iw = Math.max(1, w - pad * 2)
    const ih = Math.max(1, h - pad * 2)
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(frame.color))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)

    const ovalPath = Skia.Path.Oval(Skia.XYWHRect(pad, pad, iw, ih))
    canvas.save()
    canvas.clipPath(ovalPath, ClipOp.Intersect, true)
    drawPhoto(pad, pad, iw, ih)
    canvas.restore()

    const strokePaint = Skia.Paint()
    strokePaint.setColor(Skia.Color(contrastLine))
    strokePaint.setStyle(PaintStyle.Stroke)
    strokePaint.setStrokeWidth(Math.max(1, Math.min(lineW, pad * 0.3)))
    strokePaint.setAlphaf(0.25)
    canvas.drawPath(ovalPath, strokePaint)
    return
  }

  // 5. Dashed / Stitched / Double / Ornate
  if (style === 'dashed' || style === 'borders-stitched' || style === 'double' || style === 'ornate') {
    const pad = baseT
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(frame.color))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)
    drawPhoto(pad, pad, Math.max(1, w - pad * 2), Math.max(1, h - pad * 2))

    const strokePaint = Skia.Paint()
    strokePaint.setColor(Skia.Color(contrastLine))
    strokePaint.setStyle(PaintStyle.Stroke)
    const sw = Math.max(1, Math.min(lineW * 1.2, pad * 0.3))
    strokePaint.setStrokeWidth(sw)

    if (style === 'dashed' || style === 'borders-stitched') {
      const dash = style === 'borders-stitched' ? Math.max(3, sw * 2) : Math.max(4, sw * 4)
      strokePaint.setPathEffect(Skia.PathEffect.MakeDash([dash, dash * 0.7], 0))
      canvas.drawRect(Skia.XYWHRect(pad * 0.5, pad * 0.5, w - pad, h - pad), strokePaint)
    } else if (style === 'double') {
      canvas.drawRect(Skia.XYWHRect(pad * 0.3, pad * 0.3, w - pad * 0.6, h - pad * 0.6), strokePaint)
      canvas.drawRect(Skia.XYWHRect(pad * 0.72, pad * 0.72, w - pad * 1.44, h - pad * 1.44), strokePaint)
    } else {
      const m1 = pad * 0.35
      const m2 = pad * 0.72
      canvas.drawRect(Skia.XYWHRect(m1, m1, w - m1 * 2, h - m1 * 2), strokePaint)
      canvas.drawRect(Skia.XYWHRect(m2, m2, w - m2 * 2, h - m2 * 2), strokePaint)
      const c = Math.max(6, pad * 0.9)
      canvas.drawRect(Skia.XYWHRect(m1, m1, c, c), strokePaint)
      canvas.drawRect(Skia.XYWHRect(w - m1 - c, m1, c, c), strokePaint)
      canvas.drawRect(Skia.XYWHRect(m1, h - m1 - c, c, c), strokePaint)
      canvas.drawRect(Skia.XYWHRect(w - m1 - c, h - m1 - c, c, c), strokePaint)
    }
    return
  }

  // 6. Corners L-brackets
  if (style === 'corners') {
    const pad = baseT
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(frame.color))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)
    drawPhoto(pad, pad, Math.max(1, w - pad * 2), Math.max(1, h - pad * 2))

    const p = Skia.Paint()
    p.setColor(Skia.Color(contrastLine))
    p.setStyle(PaintStyle.Stroke)
    p.setStrokeWidth(Math.max(1.5, Math.min(lineW * 1.8, pad * 0.4)))
    p.setStrokeCap(StrokeCap.Square)
    const arm = Math.max(8, Math.round(minDim * 0.075))
    const m = Math.max(2, Math.round(pad * 0.45))
    const path = Skia.PathBuilder.Make()
    path.moveTo(m, m + arm); path.lineTo(m, m); path.lineTo(m + arm, m)
    path.moveTo(w - m - arm, m); path.lineTo(w - m, m); path.lineTo(w - m, m + arm)
    path.moveTo(m, h - m - arm); path.lineTo(m, h - m); path.lineTo(m + arm, h - m)
    path.moveTo(w - m - arm, h - m); path.lineTo(w - m, h - m); path.lineTo(w - m, h - m - arm)
    canvas.drawPath(path.build(), p)
    return
  }

  // 7. Interactive Shadow Frame
  if (style === 'shadow') {
    const borderSize = Math.max(0, Math.min(100, frame.shadowBorderSize ?? 14))
    const intensity = Math.max(0, Math.min(100, frame.shadowIntensity ?? 30))
    const angle = (((frame.shadowAngle ?? 90) % 360) + 360) % 360
    const distance = Math.max(0, Math.min(30, frame.shadowDistance ?? 4))
    const shadowHex = frame.shadowColor || '#000000'

    if (!frame.transparentBorder) {
      const bgPaint = Skia.Paint()
      bgPaint.setColor(Skia.Color(frame.color))
      canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)
    }

    const pad =
      borderSize === 0
        ? 0
        : Math.min(Math.max(2, Math.round((borderSize / 100) * minDim * 0.14)), Math.floor(minDim * 0.36))
    const iw = Math.max(1, w - pad * 2)
    const ih = Math.max(1, h - pad * 2)

    if (intensity > 0 && pad > 0) {
      const rad = (angle * Math.PI) / 180
      const distPx = (distance / 30) * minDim * 0.08
      const offsetX = Math.cos(rad) * distPx
      const offsetY = Math.sin(rad) * distPx
      const blurPx = Math.max(4, Math.round(minDim * (0.01 + (intensity / 100) * 0.032)))
      const normIntensity = intensity / 100

      const shPaint = Skia.Paint()
      shPaint.setColor(Skia.Color(hexToRgba(shadowHex, Math.min(1, normIntensity * 0.92))))
      shPaint.setImageFilter(
        Skia.ImageFilter.MakeDropShadowOnly(
          offsetX,
          offsetY,
          blurPx * 0.5,
          blurPx * 0.5,
          Skia.Color(hexToRgba(shadowHex, Math.min(1, normIntensity * 0.92))),
        ),
      )
      canvas.drawRect(Skia.XYWHRect(pad, pad, iw, ih), shPaint)
    }

    drawPhoto(pad, pad, iw, ih)
    return
  }

  // 8. Legacy Shadow & Scene Sunlit/Studio
  if (style.startsWith('shadow-') || style === 'scene-sunlit' || style === 'scene-studio') {
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(frame.color))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)
    const mult = style === 'shadow-deep' ? 1.7 : 1.35
    const pad = Math.max(3, Math.round(baseT * mult))
    const iw = Math.max(1, w - pad * 2)
    const ih = Math.max(1, h - pad * 2)
    const shColor = style === 'scene-sunlit' ? 'rgba(180,83,9,0.3)' : 'rgba(0,0,0,0.42)'
    const shPaint = Skia.Paint()
    shPaint.setImageFilter(
      Skia.ImageFilter.MakeDropShadowOnly(
        style === 'shadow-offset' ? Math.round(pad * 0.35) : 0,
        Math.max(3, Math.round(pad * 0.35)),
        Math.max(5, Math.round(pad * (style === 'shadow-deep' ? 0.55 : 0.4))),
        Math.max(5, Math.round(pad * (style === 'shadow-deep' ? 0.55 : 0.4))),
        Skia.Color(shColor),
      ),
    )
    canvas.drawRect(Skia.XYWHRect(pad, pad, iw, ih), shPaint)
    drawPhoto(pad, pad, iw, ih)
    return
  }

  // 9. Polaroid variants
  if (style.startsWith('polaroid')) {
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(frame.color))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)

    const outerPx = Math.round((Math.max(0, frame.outerSize) / 100) * minDim * 0.14)
    const innerPx = Math.round((Math.max(0, frame.innerSize) / 100) * minDim * 0.045)
    const captionPx = Math.round((Math.max(0, frame.captionSize) / 160) * minDim * 0.12)

    const matLeft = Math.min(outerPx, Math.floor(w * 0.35))
    const matTop = Math.min(outerPx, Math.floor(h * 0.3))
    const matRight = matLeft
    const matBottom = Math.min(outerPx + captionPx, Math.floor(h * 0.52))

    const matW = Math.max(1, w - matLeft - matRight)
    const matH = Math.max(1, h - matTop - matBottom)
    const safeInner = Math.min(innerPx, Math.floor(matW * 0.25), Math.floor(matH * 0.25))
    const photoX = matLeft + safeInner
    const photoY = matTop + safeInner
    const photoW = Math.max(1, matW - safeInner * 2)
    const photoH = Math.max(1, matH - safeInner * 2)
    const photoRadius = Math.min(
      photoW / 2,
      photoH / 2,
      (Math.min(photoW, photoH) * Math.max(0, frame.polaroidRadius)) / 200,
    )

    if (safeInner > 0) {
      const innerPaint = Skia.Paint()
      innerPaint.setColor(Skia.Color(frame.innerColor))
      if (photoRadius > 0) {
        canvas.drawRRect(
          Skia.RRectXY(Skia.XYWHRect(matLeft, matTop, matW, matH), photoRadius + safeInner * 0.35, photoRadius + safeInner * 0.35),
          innerPaint,
        )
      } else {
        canvas.drawRect(Skia.XYWHRect(matLeft, matTop, matW, matH), innerPaint)
      }
    }

    canvas.save()
    if (photoRadius > 0) {
      canvas.clipRRect(Skia.RRectXY(Skia.XYWHRect(photoX, photoY, photoW, photoH), photoRadius, photoRadius), ClipOp.Intersect, true)
    } else {
      canvas.clipRect(Skia.XYWHRect(photoX, photoY, photoW, photoH), ClipOp.Intersect, true)
    }
    drawPhoto(photoX, photoY, photoW, photoH)
    canvas.restore()

    if (safeInner === 0) {
      const hair = Skia.Paint()
      hair.setColor(Skia.Color(contrastLine))
      hair.setStyle(PaintStyle.Stroke)
      hair.setAlphaf(0.2)
      hair.setStrokeWidth(Math.max(1, lineW * 0.8))
      if (photoRadius > 0) {
        canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(photoX, photoY, photoW, photoH), photoRadius, photoRadius), hair)
      } else {
        canvas.drawRect(Skia.XYWHRect(photoX, photoY, photoW, photoH), hair)
      }
    }
    return
  }

  // 10. Film Edge variants
  if (style.startsWith('film')) {
    const isVert = style === 'film-vertical' || style === 'film-contact'
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(style === 'film-vintage' ? '#2c1810' : '#111216'))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)

    const strip = Math.max(6, Math.round(baseT * 1.45))
    const minor = Math.max(2, Math.round(baseT * 0.35))
    if (isVert) {
      drawPhoto(strip, minor, Math.max(1, w - strip * 2), Math.max(1, h - minor * 2))
    } else {
      drawPhoto(minor, strip, Math.max(1, w - minor * 2), Math.max(1, h - strip * 2))
    }

    const holePaint = Skia.Paint()
    holePaint.setColor(Skia.Color(frame.color === '#0f172a' ? '#e2e8f0' : frame.color))
    const holeLong = Math.max(6, Math.round(strip * 0.42))
    const holeShort = Math.max(4, Math.round(strip * 0.48))
    const step = Math.max(12, Math.round(holeLong * 2.05))
    if (isVert) {
      const lx = Math.round((strip - holeShort) / 2)
      const rx = w - strip + lx
      const r = Math.max(1, holeShort * 0.18)
      for (let y = minor + 4; y + holeLong <= h - minor; y += step) {
        canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(lx, y, holeShort, holeLong), r, r), holePaint)
        canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(rx, y, holeShort, holeLong), r, r), holePaint)
      }
    } else {
      const ty = Math.round((strip - holeShort) / 2)
      const by = h - strip + ty
      const r = Math.max(1, holeLong * 0.18)
      for (let x = minor + 4; x + holeLong <= w - minor; x += step) {
        canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(x, ty, holeLong, holeShort), r, r), holePaint)
        canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(x, by, holeLong, holeShort), r, r), holePaint)
      }
    }
    return
  }

  // 11. Wooden Procedural Frames
  if (style.startsWith('wood-')) {
    const pad = Math.max(2, Math.round(baseT * 1.35))
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(frame.color))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)

    const grainPaint = Skia.Paint()
    grainPaint.setColor(Skia.Color(accent))
    grainPaint.setStyle(PaintStyle.Stroke)
    grainPaint.setAlphaf(0.25)
    grainPaint.setStrokeWidth(Math.max(1, lineW * 0.9))
    const grainStep = Math.max(4, Math.round(pad * 0.16))
    for (let y = 2; y < h; y += grainStep) {
      const gp = Skia.PathBuilder.Make()
      gp.moveTo(0, y)
      gp.cubicTo(w * 0.33, y + (y % 3 === 0 ? 3 : -2), w * 0.66, y - 2, w, y + 1)
      canvas.drawPath(gp.build(), grainPaint)
    }

    const miterPaint = Skia.Paint()
    miterPaint.setColor(Skia.Color(accent))
    miterPaint.setStyle(PaintStyle.Stroke)
    miterPaint.setAlphaf(0.45)
    miterPaint.setStrokeWidth(Math.max(1, lineW))
    canvas.drawLine(0, 0, pad, pad, miterPaint)
    canvas.drawLine(w, 0, w - pad, pad, miterPaint)
    canvas.drawLine(0, h, pad, h - pad, miterPaint)
    canvas.drawLine(w, h, w - pad, h - pad, miterPaint)

    const iw = Math.max(1, w - pad * 2)
    const ih = Math.max(1, h - pad * 2)
    drawPhoto(pad, pad, iw, ih)

    const innerBorder = Skia.Paint()
    innerBorder.setColor(Skia.Color('rgba(0,0,0,0.35)'))
    innerBorder.setStyle(PaintStyle.Stroke)
    innerBorder.setStrokeWidth(Math.max(1.5, lineW))
    canvas.drawRect(Skia.XYWHRect(pad, pad, iw, ih), innerBorder)
    return
  }

  // 12. Classy & Museum / Gallery / Twilight
  if (style.startsWith('classy-') || style === 'scene-museum' || style === 'scene-gallery' || style === 'scene-twilight') {
    const pad = Math.max(2, Math.round(baseT * 1.25))
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(frame.color))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)
    const iw = Math.max(1, w - pad * 2)
    const ih = Math.max(1, h - pad * 2)
    drawPhoto(pad, pad, iw, ih)

    const p = Skia.Paint()
    p.setColor(Skia.Color(accent))
    p.setStyle(PaintStyle.Stroke)
    p.setStrokeWidth(Math.max(1, Math.min(lineW * 1.3, pad * 0.25)))
    canvas.drawRect(Skia.XYWHRect(pad * 0.45, pad * 0.45, w - pad * 0.9, h - pad * 0.9), p)
    p.setStrokeWidth(Math.max(1, Math.min(lineW * 0.9, pad * 0.2)))
    canvas.drawRect(Skia.XYWHRect(pad, pad, iw, ih), p)
    return
  }

  // 13. Cute Procedural Frames
  if (style.startsWith('cute-')) {
    const pad = Math.max(2, Math.round(baseT * 1.25))
    const iw = Math.max(1, w - pad * 2)
    const ih = Math.max(1, h - pad * 2)
    const bgPaint = Skia.Paint()
    bgPaint.setColor(Skia.Color(frame.color))
    canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgPaint)

    if (opt?.previewKind === 'dots' || opt?.previewKind === 'hearts') {
      drawPolkaOrHeartSkia(
        canvas,
        w,
        h,
        accent,
        Math.max(8, Math.round(pad * 0.65)),
        Math.max(2, Math.round(pad * 0.14)),
        opt.previewKind === 'hearts',
      )
      const r = Math.max(4, pad * 0.25)
      canvas.save()
      canvas.clipRRect(Skia.RRectXY(Skia.XYWHRect(pad, pad, iw, ih), r, r), ClipOp.Intersect, true)
      drawPhoto(pad, pad, iw, ih)
      canvas.restore()
      const strokeP = Skia.Paint()
      strokeP.setColor(Skia.Color(accent))
      strokeP.setStyle(PaintStyle.Stroke)
      strokeP.setStrokeWidth(Math.max(1, Math.min(lineW * 1.2, pad * 0.25)))
      canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(pad, pad, iw, ih), r, r), strokeP)
    } else {
      const bump = Math.max(3, Math.round(pad * 0.42))
      const scPath = buildScallopSkPath(pad, pad, iw, ih, bump)
      canvas.save()
      canvas.clipPath(scPath, ClipOp.Intersect, true)
      drawPhoto(pad, pad, iw, ih)
      canvas.restore()
      const strokeP = Skia.Paint()
      strokeP.setColor(Skia.Color(accent))
      strokeP.setStyle(PaintStyle.Stroke)
      strokeP.setStrokeWidth(Math.max(1, Math.min(lineW * 1.1, pad * 0.25)))
      canvas.drawPath(scPath, strokeP)
    }
    return
  }

  // 14. Funky Procedural Frames
  if (style.startsWith('funky-')) {
    const pad = Math.max(2, Math.round(baseT * 1.2))
    const iw = Math.max(1, w - pad * 2)
    const ih = Math.max(1, h - pad * 2)

    if (opt?.previewKind === 'gradient') {
      const gp = Skia.Paint()
      gp.setShader(
        Skia.Shader.MakeLinearGradient(
          { x: 0, y: 0 },
          { x: w, y: h },
          [Skia.Color(frame.color), Skia.Color(accent)],
          null,
          TileMode.Clamp,
        ),
      )
      canvas.drawRect(Skia.XYWHRect(0, 0, w, h), gp)
    } else if (opt?.previewKind === 'checker') {
      const bgP = Skia.Paint()
      bgP.setColor(Skia.Color(frame.color))
      canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgP)
      const chP = Skia.Paint()
      chP.setColor(Skia.Color(accent))
      const cell = Math.max(8, Math.round(pad * 0.5))
      for (let y = 0; y < h; y += cell) {
        for (let x = 0; x < w; x += cell) {
          if (((Math.floor(x / cell) + Math.floor(y / cell)) & 1) === 0) {
            canvas.drawRect(Skia.XYWHRect(x, y, cell, cell), chP)
          }
        }
      }
    } else if (opt?.previewKind === 'stripe') {
      const bgP = Skia.Paint()
      bgP.setColor(Skia.Color(frame.color))
      canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgP)
      const stP = Skia.Paint()
      stP.setColor(Skia.Color(accent))
      const sw = Math.max(6, Math.round(pad * 0.45))
      stP.setStrokeWidth(sw)
      for (let i = -h; i < w + h; i += sw * 2.2) {
        canvas.drawLine(i, 0, i + h, h, stP)
      }
    } else {
      const bgP = Skia.Paint()
      bgP.setColor(Skia.Color(frame.color))
      canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgP)
      drawPolkaOrHeartSkia(
        canvas,
        w,
        h,
        accent,
        Math.max(14, Math.round(pad * 0.65)),
        Math.max(3, Math.round(pad * 0.16)),
        false,
      )
    }

    drawPhoto(pad, pad, iw, ih)
    const borderP = Skia.Paint()
    borderP.setColor(Skia.Color(contrastLine))
    borderP.setStyle(PaintStyle.Stroke)
    borderP.setStrokeWidth(Math.max(1.5, lineW))
    canvas.drawRect(Skia.XYWHRect(pad, pad, iw, ih), borderP)
    return
  }

  // Fallback solid mat
  const bgP = Skia.Paint()
  bgP.setColor(Skia.Color(frame.color))
  canvas.drawRect(Skia.XYWHRect(0, 0, w, h), bgP)
  drawPhoto(baseT, baseT, Math.max(1, w - baseT * 2), Math.max(1, h - baseT * 2))
}
