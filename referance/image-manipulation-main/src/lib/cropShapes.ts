import type { CropRegion, CropShapeType, CropTargetSize } from '@/types/editor'

export type CropShapeOption = {
  id: CropShapeType
  label: string
}

export const SOCIAL_CROP_PRESETS: CropTargetSize[] = [
  { id: 'whatsapp-dp', label: 'WhatsApp DP', width: 500, height: 500 },
  { id: 'instagram-post', label: 'Instagram Post (Portrait)', width: 1080, height: 1350 },
  { id: 'instagram-post-square', label: 'Instagram Post (Square)', width: 1080, height: 1080 },
  { id: 'instagram-story', label: 'Instagram Story / Reel', width: 1080, height: 1920 },
  { id: 'youtube-thumb', label: 'YouTube Thumbnail', width: 1280, height: 720 },
  { id: 'facebook-post', label: 'Facebook Post (Portrait)', width: 1080, height: 1350 },
  { id: 'facebook-post-square', label: 'Facebook Post (Square)', width: 1080, height: 1080 },
  { id: 'facebook-cover', label: 'Facebook Cover', width: 851, height: 315 },
  { id: 'pinterest-post', label: 'Pinterest Post', width: 1000, height: 1500 },
  { id: 'wallpaper', label: 'Desktop Wallpaper', width: 1920, height: 1080 },
  { id: 'mobile-wallpaper', label: 'Mobile Wallpaper', width: 1080, height: 1920 },
]

export const CROP_SHAPE_OPTIONS: CropShapeOption[] = [
  { id: 'freeform', label: 'Freeform' },
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'square', label: 'Square' },
  { id: 'rounded-rectangle', label: 'Rounded' },
  { id: 'circle', label: 'Circle' },
  { id: 'ellipse', label: 'Ellipse' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'pentagon', label: 'Pentagon' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'star', label: 'Star' },
  { id: 'heart', label: 'Heart' },
]

export const CROP_ASPECT_PRESETS: Array<{ id: string; label: string; ratio: number | null }> = [
  { id: 'free', label: 'Free', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '3:2', label: '3:2', ratio: 3 / 2 },
  { id: '2:3', label: '2:3', ratio: 2 / 3 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
]

export function isAspectLockedCropShape(shape: CropShapeType): boolean {
  return shape === 'square' || shape === 'circle'
}

export function isRectangularCropShape(shape: CropShapeType): boolean {
  return shape === 'freeform' || shape === 'rectangle' || shape === 'square'
}

/**
 * Computes a centered crop region in original image pixel coordinates,
 * clamping to the original image dimensions while preserving the requested aspect ratio.
 */
export function computeCenteredCropRegion(
  imgWidth: number,
  imgHeight: number,
  cropAspect: number | null,
  cropTargetSize: CropTargetSize | null = null,
): CropRegion {
  const ow = Math.max(1, Math.round(imgWidth))
  const oh = Math.max(1, Math.round(imgHeight))

  let width: number
  let height: number

  if (cropTargetSize) {
    const scale = Math.min(1, ow / cropTargetSize.width, oh / cropTargetSize.height)
    width = Math.min(ow, Math.max(1, Math.round(cropTargetSize.width * scale)))
    height = Math.min(oh, Math.max(1, Math.round(cropTargetSize.height * scale)))
  } else if (cropAspect === null) {
    width = Math.min(ow, Math.max(1, Math.round(ow * 0.95)))
    height = Math.min(oh, Math.max(1, Math.round(oh * 0.95)))
  } else if (Math.abs(cropAspect - 1) < 1e-6) {
    const side = Math.min(ow, oh, Math.max(1, Math.round((ow + oh) / 4)))
    width = side
    height = side
  } else if (cropAspect > 1) {
    width = Math.min(ow, Math.max(1, Math.round(ow * 0.75)))
    height = Math.max(1, Math.round(width / cropAspect))
    if (width > ow || height > oh) {
      const scale = Math.min(ow / width, oh / height)
      width = Math.min(ow, Math.max(1, Math.round(width * scale)))
      height = Math.min(oh, Math.max(1, Math.round(width / cropAspect)))
    }
  } else {
    height = Math.min(oh, Math.max(1, Math.round(oh * 0.75)))
    width = Math.max(1, Math.round(height * cropAspect))
    if (width > ow || height > oh) {
      const scale = Math.min(ow / width, oh / height)
      height = Math.min(oh, Math.max(1, Math.round(height * scale)))
      width = Math.min(ow, Math.max(1, Math.round(height * cropAspect)))
    }
  }

  return {
    x: Math.max(0, Math.round((ow - width) / 2)),
    y: Math.max(0, Math.round((oh - height) / 2)),
    width,
    height,
  }
}

type Pt = { x: number; y: number }

function normalizePointsToBox(pts: Pt[], x: number, y: number, w: number, h: number): Pt[] {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const pt of pts) {
    if (pt.x < minX) minX = pt.x
    if (pt.y < minY) minY = pt.y
    if (pt.x > maxX) maxX = pt.x
    if (pt.y > maxY) maxY = pt.y
  }
  const spanX = maxX - minX || 1
  const spanY = maxY - minY || 1
  return pts.map((pt) => ({
    x: x + ((pt.x - minX) / spanX) * w,
    y: y + ((pt.y - minY) / spanY) * h,
  }))
}

export function getCropPolygonPoints(
  shape: CropShapeType,
  x: number,
  y: number,
  w: number,
  h: number,
): Pt[] | null {
  if (shape === 'triangle') {
    return [
      { x: x + w / 2, y },
      { x: x + w, y: y + h },
      { x, y: y + h },
    ]
  }
  if (shape === 'diamond') {
    return [
      { x: x + w / 2, y },
      { x: x + w, y: y + h / 2 },
      { x: x + w / 2, y: y + h },
      { x, y: y + h / 2 },
    ]
  }
  if (shape === 'pentagon' || shape === 'hexagon') {
    const sides = shape === 'pentagon' ? 5 : 6
    const raw: Pt[] = []
    for (let i = 0; i < sides; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / sides
      raw.push({ x: Math.cos(angle), y: Math.sin(angle) })
    }
    return normalizePointsToBox(raw, x, y, w, h)
  }
  if (shape === 'star') {
    const raw: Pt[] = []
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 1 : 0.42
      const angle = -Math.PI / 2 + (i * Math.PI) / 5
      raw.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r })
    }
    return normalizePointsToBox(raw, x, y, w, h)
  }
  return null
}

/**
 * Traces the crop shape subpath onto a Canvas 2D context.
 * Caller should call ctx.beginPath() before invoking this if starting a new path.
 */
export function traceCropShapeSubpath(
  ctx: CanvasRenderingContext2D,
  shape: CropShapeType,
  x: number,
  y: number,
  w: number,
  h: number,
  cornerRadiusPct = 16,
) {
  if (shape === 'circle' || shape === 'ellipse') {
    ctx.ellipse(x + w / 2, y + h / 2, Math.max(1, w / 2), Math.max(1, h / 2), 0, 0, Math.PI * 2)
    ctx.closePath()
    return
  }

  if (shape === 'rounded-rectangle') {
    const r = Math.min(w, h) * Math.max(0, Math.min(0.5, cornerRadiusPct / 100))
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + r)
    ctx.lineTo(x + w, y + h - r)
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    ctx.lineTo(x + r, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - r)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.closePath()
    return
  }

  if (shape === 'heart') {
    const cx = x + w / 2
    ctx.moveTo(cx, y + h * 0.96)
    ctx.bezierCurveTo(x + w * 0.1, y + h * 0.62, x, y + h * 0.36, x, y + h * 0.26)
    ctx.bezierCurveTo(x, y + h * 0.06, x + w * 0.22, y, cx, y + h * 0.24)
    ctx.bezierCurveTo(x + w * 0.78, y, x + w, y + h * 0.06, x + w, y + h * 0.26)
    ctx.bezierCurveTo(x + w, y + h * 0.36, x + w * 0.9, y + h * 0.62, cx, y + h * 0.96)
    ctx.closePath()
    return
  }

  const pts = getCropPolygonPoints(shape, x, y, w, h)
  if (pts && pts.length > 0) {
    ctx.moveTo(pts[0].x, pts[0].y)
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y)
    }
    ctx.closePath()
    return
  }

  ctx.rect(x, y, w, h)
}

/**
 * Generates an SVG path string for a crop shape inside [x..x+w, y..y+h].
 */
export function getCropShapeSvgPath(
  shape: CropShapeType,
  x: number,
  y: number,
  w: number,
  h: number,
  cornerRadiusPct = 16,
): string {
  if (shape === 'circle' || shape === 'ellipse') {
    const rx = Math.max(1, w / 2)
    const ry = Math.max(1, h / 2)
    const cx = x + rx
    const cy = y + ry
    return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`
  }

  if (shape === 'rounded-rectangle') {
    const r = Math.min(w, h) * Math.max(0, Math.min(0.5, cornerRadiusPct / 100))
    return `M ${x + r} ${y} L ${x + w - r} ${y} Q ${x + w} ${y} ${x + w} ${y + r} L ${x + w} ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} L ${x + r} ${y + h} Q ${x} ${y + h} ${x} ${y + h - r} L ${x} ${y + r} Q ${x} ${y} ${x + r} ${y} Z`
  }

  if (shape === 'heart') {
    const cx = x + w / 2
    return `M ${cx} ${y + h * 0.96} C ${x + w * 0.1} ${y + h * 0.62}, ${x} ${y + h * 0.36}, ${x} ${y + h * 0.26} C ${x} ${y + h * 0.06}, ${x + w * 0.22} ${y}, ${cx} ${y + h * 0.24} C ${x + w * 0.78} ${y}, ${x + w} ${y + h * 0.06}, ${x + w} ${y + h * 0.26} C ${x + w} ${y + h * 0.36}, ${x + w * 0.9} ${y + h * 0.62}, ${cx} ${y + h * 0.96} Z`
  }

  const pts = getCropPolygonPoints(shape, x, y, w, h)
  if (pts && pts.length > 0) {
    return (
      `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)} ` +
      pts
        .slice(1)
        .map((p) => `L ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
        .join(' ') +
      ' Z'
    )
  }

  return `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`
}
