import { loadHtmlImage } from '@/lib/imageProcessing/transforms'
import type { MosaicPattern } from '@/types/editor'

function getMosaicCellSize(width: number, height: number, intensity: number): number {
  const baseDim = Math.max(200, Math.min(width, height))
  const minCell = Math.max(4, Math.round(baseDim * 0.008))
  const maxCell = Math.max(18, Math.round(baseDim * 0.09))
  const t = Math.min(100, Math.max(1, intensity)) / 100
  return Math.round(minCell + t * (maxCell - minCell))
}

function sampleRegionRgba(
  data: Uint8ClampedArray,
  imgW: number,
  imgH: number,
  cx: number,
  cy: number,
  halfSpan: number,
): string {
  const x0 = Math.max(0, Math.floor(cx - halfSpan))
  const x1 = Math.min(imgW - 1, Math.ceil(cx + halfSpan))
  const y0 = Math.max(0, Math.floor(cy - halfSpan))
  const y1 = Math.min(imgH - 1, Math.ceil(cy + halfSpan))

  const step = Math.max(1, Math.floor(Math.max(x1 - x0, y1 - y0) / 4))
  let r = 0
  let g = 0
  let b = 0
  let a = 0
  let count = 0

  for (let y = y0; y <= y1; y += step) {
    const rowOffset = y * imgW
    for (let x = x0; x <= x1; x += step) {
      const idx = (rowOffset + x) * 4
      r += data[idx]
      g += data[idx + 1]
      b += data[idx + 2]
      a += data[idx + 3]
      count++
    }
  }

  if (count === 0) return 'rgba(0,0,0,0)'
  return `rgba(${Math.round(r / count)},${Math.round(g / count)},${Math.round(b / count)},${(a / count / 255).toFixed(3)})`
}

function drawPolygon(ctx: CanvasRenderingContext2D, points: Array<[number, number]>) {
  ctx.beginPath()
  ctx.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1])
  }
  ctx.closePath()
  ctx.fill()
}

/**
 * Generates a full-frame mosaic canvas using Square, Triangle, or Hexagon tiling.
 */
export function generateMosaicCanvas(
  sourceImg: HTMLImageElement | HTMLCanvasElement,
  width: number,
  height: number,
  pattern: MosaicPattern,
  intensity: number,
): HTMLCanvasElement {
  const w = Math.max(1, Math.round(width))
  const h = Math.max(1, Math.round(height))

  const srcCanvas = document.createElement('canvas')
  srcCanvas.width = w
  srcCanvas.height = h
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true })
  const outCanvas = document.createElement('canvas')
  outCanvas.width = w
  outCanvas.height = h
  const outCtx = outCanvas.getContext('2d')

  if (!srcCtx || !outCtx) return outCanvas

  srcCtx.drawImage(sourceImg, 0, 0, w, h)
  const { data } = srcCtx.getImageData(0, 0, w, h)
  const cell = getMosaicCellSize(w, h, intensity)

  if (pattern === 'square') {
    const half = cell * 0.45
    for (let y = 0; y < h; y += cell) {
      const boxH = Math.min(cell, h - y)
      for (let x = 0; x < w; x += cell) {
        const boxW = Math.min(cell, w - x)
        outCtx.fillStyle = sampleRegionRgba(data, w, h, x + boxW / 2, y + boxH / 2, half)
        outCtx.fillRect(x, y, boxW + 0.5, boxH + 0.5)
      }
    }
    return outCanvas
  }

  if (pattern === 'triangle') {
    const triH = Math.max(4, Math.round(cell * 0.866))
    const halfW = cell / 2
    const rows = Math.ceil(h / triH) + 1
    const cols = Math.ceil(w / halfW) + 2
    const sampleSpan = cell * 0.25

    for (let row = 0; row < rows; row++) {
      const yTop = row * triH
      const yBot = yTop + triH
      for (let col = -1; col < cols; col++) {
        const xBase = col * halfW
        const pointsUp = (row + col) % 2 === 0
        // Slight 0.6px bleed prevents anti-aliased seams between adjacent triangles
        const pts: Array<[number, number]> = pointsUp
          ? [
              [xBase, yTop - 0.6],
              [xBase - halfW - 0.6, yBot + 0.6],
              [xBase + halfW + 0.6, yBot + 0.6],
            ]
          : [
              [xBase - halfW - 0.6, yTop - 0.6],
              [xBase + halfW + 0.6, yTop - 0.6],
              [xBase, yBot + 0.6],
            ]
        const cx = xBase
        const cy = pointsUp ? yTop + triH * 0.62 : yTop + triH * 0.38
        outCtx.fillStyle = sampleRegionRgba(data, w, h, cx, cy, sampleSpan)
        drawPolygon(outCtx, pts)
      }
    }
    return outCanvas
  }

  // Hexagon (pointy-top tiling)
  const r = Math.max(4, cell * 0.6)
  const hexW = Math.sqrt(3) * r
  const rowStep = 1.5 * r
  const rows = Math.ceil(h / rowStep) + 2
  const cols = Math.ceil(w / hexW) + 2
  const drawR = r + 0.7
  const sampleSpan = r * 0.5

  for (let row = -1; row < rows; row++) {
    const cy = row * rowStep
    const xOffset = (row & 1) !== 0 ? hexW / 2 : 0
    for (let col = -1; col < cols; col++) {
      const cx = col * hexW + xOffset
      const pts: Array<[number, number]> = []
      for (let k = 0; k < 6; k++) {
        const angle = (Math.PI / 180) * (60 * k - 30)
        pts.push([cx + drawR * Math.cos(angle), cy + drawR * Math.sin(angle)])
      }
      outCtx.fillStyle = sampleRegionRgba(data, w, h, cx, cy, sampleSpan)
      drawPolygon(outCtx, pts)
    }
  }

  return outCanvas
}

/**
 * Applies the masked mosaic effect onto the full-resolution image and returns a PNG data URL.
 */
export async function applyMosaicWithMask(
  sourceSrc: string,
  width: number,
  height: number,
  maskCanvas: HTMLCanvasElement,
  pattern: MosaicPattern,
  intensity: number,
): Promise<{ src: string; width: number; height: number }> {
  const imgEl = await loadHtmlImage(sourceSrc)
  const w = Math.max(1, Math.round(width))
  const h = Math.max(1, Math.round(height))

  const mosaicCanvas = generateMosaicCanvas(imgEl, w, h, pattern, intensity)

  const maskedMosaic = document.createElement('canvas')
  maskedMosaic.width = w
  maskedMosaic.height = h
  const mCtx = maskedMosaic.getContext('2d')
  if (mCtx) {
    mCtx.drawImage(mosaicCanvas, 0, 0, w, h)
    mCtx.globalCompositeOperation = 'destination-in'
    mCtx.drawImage(maskCanvas, 0, 0, w, h)
    mCtx.globalCompositeOperation = 'source-over'
  }

  const finalCanvas = document.createElement('canvas')
  finalCanvas.width = w
  finalCanvas.height = h
  const fCtx = finalCanvas.getContext('2d')
  if (fCtx) {
    fCtx.drawImage(imgEl, 0, 0, w, h)
    fCtx.drawImage(maskedMosaic, 0, 0, w, h)
  }

  return { src: finalCanvas.toDataURL('image/png'), width: w, height: h }
}
