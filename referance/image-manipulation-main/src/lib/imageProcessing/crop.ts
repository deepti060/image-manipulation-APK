import type { CropRegion, CropShapeType, CropTargetSize } from '@/types/editor'
import { isRectangularCropShape, traceCropShapeSubpath } from '@/lib/cropShapes'
import { loadHtmlImage } from '@/lib/imageProcessing/transforms'

export async function cropImageByShape(
  src: string,
  imgWidth: number,
  imgHeight: number,
  region: CropRegion,
  cropShape: CropShapeType,
  cornerRadiusPct = 16,
  targetSize: CropTargetSize | null = null,
): Promise<{ src: string; width: number; height: number }> {
  const sx = Math.max(0, Math.min(imgWidth - 1, Math.round(region.x)))
  const sy = Math.max(0, Math.min(imgHeight - 1, Math.round(region.y)))
  const sw = Math.max(1, Math.min(imgWidth - sx, Math.round(region.width)))
  const sh = Math.max(1, Math.min(imgHeight - sy, Math.round(region.height)))

  const outW = targetSize ? Math.max(1, targetSize.width) : sw
  const outH = targetSize ? Math.max(1, targetSize.height) : sh

  const imgEl = await loadHtmlImage(src)
  const offscreen = document.createElement('canvas')
  offscreen.width = outW
  offscreen.height = outH
  const ctx = offscreen.getContext('2d')
  if (!ctx) return { src, width: imgWidth, height: imgHeight }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  if (!isRectangularCropShape(cropShape)) {
    ctx.save()
    ctx.beginPath()
    traceCropShapeSubpath(ctx, cropShape, 0, 0, outW, outH, cornerRadiusPct)
    ctx.clip()
    ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, outW, outH)
    ctx.restore()
  } else {
    ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, outW, outH)
  }

  return {
    src: offscreen.toDataURL('image/png'),
    width: outW,
    height: outH,
  }
}
