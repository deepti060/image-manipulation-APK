import { FabricImage, Shadow, StaticCanvas, Textbox } from 'fabric'
import { createFabricShape } from '@/lib/shapes'
import { hasPendingAdjustments, renderProcessedDataUrl } from '@/lib/imageProcessing/adjustments'
import {
  DEFAULT_FRAME,
  type ExportFormat,
  type FilterSettings,
  type FrameSettings,
  type ImageAdjustments,
  type ImageState,
  type ShapeObject,
  type TextObject,
} from '@/types/editor'

export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = src
  })
}

export async function createWorkingBitmap(
  src: string,
  maxSide = 1100,
): Promise<{ canvas: HTMLCanvasElement; width: number; height: number }> {
  const img = await loadHtmlImage(src)
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight, 1))
  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx?.drawImage(img, 0, 0, width, height)
  return { canvas, width, height }
}

export async function resizeImageDataUrl(
  src: string,
  targetW: number,
  targetH: number,
): Promise<{ src: string; width: number; height: number }> {
  const w = Math.min(8000, Math.max(1, Math.round(targetW)))
  const h = Math.min(8000, Math.max(1, Math.round(targetH)))
  const imgEl = await loadHtmlImage(src)
  const offscreen = document.createElement('canvas')
  offscreen.width = w
  offscreen.height = h
  const ctx = offscreen.getContext('2d')
  if (!ctx) return { src, width: w, height: h }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(imgEl, 0, 0, w, h)
  return { src: offscreen.toDataURL('image/png'), width: w, height: h }
}

export async function rotateImageDataUrl(
  src: string,
  width: number,
  height: number,
  degrees: 90 | -90,
): Promise<{ src: string; width: number; height: number }> {
  const imgEl = await loadHtmlImage(src)
  const nextW = height
  const nextH = width
  const offscreen = document.createElement('canvas')
  offscreen.width = nextW
  offscreen.height = nextH
  const ctx = offscreen.getContext('2d')
  if (!ctx) return { src, width, height }

  ctx.translate(nextW / 2, nextH / 2)
  ctx.rotate((degrees * Math.PI) / 180)
  ctx.drawImage(imgEl, -width / 2, -height / 2)
  return { src: offscreen.toDataURL('image/png'), width: nextW, height: nextH }
}

export function drawStraightenedImage(
  ctx: CanvasRenderingContext2D,
  sourceImg: HTMLImageElement | HTMLCanvasElement,
  width: number,
  height: number,
  degrees: number,
) {
  if (Math.abs(degrees) < 0.01) {
    ctx.drawImage(sourceImg, 0, 0, width, height)
    return
  }

  const rad = (degrees * Math.PI) / 180
  const absCos = Math.abs(Math.cos(rad))
  const absSin = Math.abs(Math.sin(rad))
  const fillScale = Math.max(
    absCos + (height / Math.max(1, width)) * absSin,
    (width / Math.max(1, height)) * absSin + absCos,
  )

  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.rotate(rad)
  ctx.scale(fillScale, fillScale)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(sourceImg, -width / 2, -height / 2, width, height)
  ctx.restore()
}

export async function straightenImageDataUrl(
  src: string,
  width: number,
  height: number,
  degrees: number,
): Promise<{ src: string; width: number; height: number }> {
  const imgEl = await loadHtmlImage(src)
  const offscreen = document.createElement('canvas')
  offscreen.width = width
  offscreen.height = height
  const ctx = offscreen.getContext('2d')
  if (!ctx) return { src, width, height }
  drawStraightenedImage(ctx, imgEl, width, height, degrees)
  return { src: offscreen.toDataURL('image/png'), width, height }
}

export async function flipImageDataUrl(
  src: string,
  width: number,
  height: number,
  direction: 'horizontal' | 'vertical',
): Promise<{ src: string; width: number; height: number }> {
  const imgEl = await loadHtmlImage(src)
  const offscreen = document.createElement('canvas')
  offscreen.width = width
  offscreen.height = height
  const ctx = offscreen.getContext('2d')
  if (!ctx) return { src, width, height }

  ctx.translate(direction === 'horizontal' ? width : 0, direction === 'vertical' ? height : 0)
  ctx.scale(direction === 'horizontal' ? -1 : 1, direction === 'vertical' ? -1 : 1)
  ctx.drawImage(imgEl, 0, 0)
  return { src: offscreen.toDataURL('image/png'), width, height }
}

export async function exportComposition(params: {
  image: ImageState
  adjustments: ImageAdjustments
  filter: FilterSettings
  frame?: FrameSettings
  shapes: ShapeObject[]
  texts: TextObject[]
  format: ExportFormat
  quality?: number
}): Promise<string> {
  const {
    image,
    adjustments,
    filter,
    frame = DEFAULT_FRAME,
    shapes,
    texts,
    format,
    quality = 0.92,
  } = params

  const sourceToExport = hasPendingAdjustments(adjustments, filter, frame)
    ? await renderProcessedDataUrl(image.src, image.width, image.height, adjustments, filter, frame)
    : image.src

  const exportEl = document.createElement('canvas')
  exportEl.width = image.width
  exportEl.height = image.height
  const staticCanvas = new StaticCanvas(exportEl, {
    width: image.width,
    height: image.height,
    backgroundColor: format === 'jpeg' ? '#ffffff' : undefined,
  })

  const fabricImg = await FabricImage.fromURL(sourceToExport)
  fabricImg.set({ left: 0, top: 0, originX: 'left', originY: 'top' })
  staticCanvas.add(fabricImg)

  shapes.forEach((sh) => {
    staticCanvas.add(createFabricShape(sh, 1, 0, 0, false))
  })

  texts.forEach((item) => {
    const textNode = new Textbox(item.text, {
      left: item.x,
      top: item.y,
      width: item.width,
      angle: item.rotation,
      fontSize: item.fontSize,
      fontFamily: item.fontFamily,
      fontWeight: item.fontWeight,
      fontStyle: item.fontStyle,
      underline: item.underline,
      textAlign: item.textAlign,
      fill: item.fill,
      opacity: (item.opacity ?? 100) / 100,
      shadow: item.shadow?.enabled
        ? new Shadow({
            color: item.shadow.color,
            blur: item.shadow.blur,
            offsetX: item.shadow.offsetX,
            offsetY: item.shadow.offsetY,
          })
        : undefined,
      originX: 'left',
      originY: 'top',
    })
    staticCanvas.add(textNode)
  })

  staticCanvas.renderAll()
  const dataUrl = staticCanvas.toDataURL({
    format,
    quality,
    multiplier: 1,
  })
  staticCanvas.dispose()
  return dataUrl
}
