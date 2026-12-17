import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_FRAME,
  type FilterPresetId,
  type FilterSettings,
  type FrameSettings,
  type ImageAdjustments,
} from '@/types/editor'
import {
  applyFilterToRgb,
  FILTER_PRESETS,
  getFilterRecipe,
  getVignetteMultiplier,
} from '@/lib/imageProcessing/filters'
import { applyFrameToCanvas, applyFrameToCanvasAsync } from '@/lib/imageProcessing/frames'
import { drawStraightenedImage, loadHtmlImage } from '@/lib/imageProcessing/transforms'

export function hasPendingAdjustments(
  adj: ImageAdjustments,
  filter: FilterSettings,
  frame: FrameSettings = DEFAULT_FRAME,
): boolean {
  return (
    adj.brightness !== DEFAULT_ADJUSTMENTS.brightness ||
    adj.contrast !== DEFAULT_ADJUSTMENTS.contrast ||
    adj.saturation !== DEFAULT_ADJUSTMENTS.saturation ||
    adj.exposure !== DEFAULT_ADJUSTMENTS.exposure ||
    adj.temperature !== DEFAULT_ADJUSTMENTS.temperature ||
    adj.tint !== DEFAULT_ADJUSTMENTS.tint ||
    adj.highlights !== DEFAULT_ADJUSTMENTS.highlights ||
    adj.shadows !== DEFAULT_ADJUSTMENTS.shadows ||
    adj.sharpness !== DEFAULT_ADJUSTMENTS.sharpness ||
    adj.detail !== DEFAULT_ADJUSTMENTS.detail ||
    adj.gradation !== DEFAULT_ADJUSTMENTS.gradation ||
    adj.grainIntensity > 0 ||
    adj.vignette !== DEFAULT_ADJUSTMENTS.vignette ||
    adj.blur !== DEFAULT_ADJUSTMENTS.blur ||
    adj.opacity !== DEFAULT_ADJUSTMENTS.opacity ||
    adj.invert !== DEFAULT_ADJUSTMENTS.invert ||
    adj.straighten !== DEFAULT_ADJUSTMENTS.straighten ||
    (filter.preset !== 'none' && filter.intensity > 0) ||
    frame.style !== 'none'
  )
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v
}

function separableBoxBlur(
  src: Float32Array,
  width: number,
  height: number,
  radius: number,
  out: Float32Array,
  scratch: Float32Array,
) {
  if (radius <= 0) {
    out.set(src)
    return
  }

  // Horizontal sliding-window pass: src -> scratch
  for (let y = 0; y < height; y++) {
    const row = y * width
    let sum = 0
    const initEnd = Math.min(width - 1, radius)
    for (let kx = 0; kx <= initEnd; kx++) {
      sum += src[row + kx]
    }
    let count = initEnd + 1

    for (let x = 0; x < width; x++) {
      scratch[row + x] = sum / count
      const addIdx = x + 1 + radius
      if (addIdx < width) {
        sum += src[row + addIdx]
        count++
      }
      const remIdx = x - radius
      if (remIdx >= 0) {
        sum -= src[row + remIdx]
        count--
      }
    }
  }

  // Vertical sliding-window pass: scratch -> out
  for (let x = 0; x < width; x++) {
    let sum = 0
    const initEnd = Math.min(height - 1, radius)
    for (let ky = 0; ky <= initEnd; ky++) {
      sum += scratch[ky * width + x]
    }
    let count = initEnd + 1

    for (let y = 0; y < height; y++) {
      out[y * width + x] = sum / count
      const addIdx = y + 1 + radius
      if (addIdx < height) {
        sum += scratch[addIdx * width + x]
        count++
      }
      const remIdx = y - radius
      if (remIdx >= 0) {
        sum -= scratch[remIdx * width + x]
        count--
      }
    }
  }
}

function applyStructureDetail(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  amount: number,
  gradation: number,
) {
  if (amount <= 0 || width < 5 || height < 5) return
  const total = width * height
  const lum = new Float32Array(total)
  for (let i = 0; i < total; i++) {
    const idx = i * 4
    lum[i] = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]
  }

  // Multi-scale local structure decomposition (resolution-aware, O(W*H))
  const minDim = Math.min(width, height)
  const fineRadius = Math.max(2, Math.min(7, Math.round(minDim * 0.0035)))
  const medRadius = Math.max(6, Math.min(24, Math.round(minDim * 0.016)))

  const scratch = new Float32Array(total)
  const blurFine = new Float32Array(total)
  const blurMedPass1 = new Float32Array(total)
  const blurMed = new Float32Array(total)

  separableBoxBlur(lum, width, height, fineRadius, blurFine, scratch)
  separableBoxBlur(lum, width, height, medRadius, blurMedPass1, scratch)
  separableBoxBlur(blurMedPass1, width, height, medRadius, blurMed, scratch)

  // Negative gradation emphasizes tight crisp micro-detail; positive emphasizes broader tonal structure
  const gradNorm = gradation / 100
  const fineWeight = gradNorm < 0 ? 0.65 + 0.25 * -gradNorm : 0.65
  const midWeight = gradNorm < 0 ? 0.55 - 0.25 * -gradNorm : 0.55 + 0.45 * gradNorm
  const detailGain = (amount / 100) * 1.85
  const knee = 48

  for (let i = 0; i < total; i++) {
    const idx = i * 4
    if (data[idx + 3] === 0) continue

    const curLum = lum[i]
    const highFreq = curLum - blurFine[i]
    const midFreq = blurFine[i] - blurMed[i]
    const rawDetail = fineWeight * highFreq + midWeight * midFreq

    // Soft-knee compression prevents harsh ringing halos on hard text/graphic edges
    const softDetail = (rawDetail * knee) / (knee + Math.abs(rawDetail))

    // Protect pure black and pure white extremes from muddy noise/halos
    const lumNorm = curLum / 255
    const tonalGuard = 0.25 + 0.75 * Math.min(1, 4 * lumNorm * (1 - lumNorm) * 1.4)
    const targetLum = clampByte(curLum + softDetail * detailGain * tonalGuard)
    const delta = targetLum - curLum

    if (curLum > 0.5) {
      const blend = Math.min(1, curLum / 24)
      const scale = targetLum / curLum
      const mul = 1 - blend + blend * scale
      const add = (1 - blend) * delta
      data[idx] = clampByte(data[idx] * mul + add)
      data[idx + 1] = clampByte(data[idx + 1] * mul + add)
      data[idx + 2] = clampByte(data[idx + 2] * mul + add)
    } else {
      data[idx] = clampByte(data[idx] + delta)
      data[idx + 1] = clampByte(data[idx + 1] + delta)
      data[idx + 2] = clampByte(data[idx + 2] + delta)
    }
  }
}

function applyVignette(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  intensity: number,
) {
  if (intensity <= 0) return

  const strength = Math.min(1, intensity / 100) * 0.88
  const invW = 2 / Math.max(1, width - 1)
  const invH = 2 / Math.max(1, height - 1)

  for (let y = 0; y < height; y++) {
    const ny = y * invH - 1
    const nySq = ny * ny
    const rowOffset = y * width * 4

    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x * 4
      if (data[idx + 3] === 0) continue

      const nx = x * invW - 1
      const distSq = nx * nx + nySq
      if (distSq <= 0.25) continue

      const raw = Math.min(1, (distSq - 0.25) / 1.75)
      const smooth = raw * raw * (3 - 2 * raw)
      const mul = 1 - smooth * strength

      data[idx] = clampByte(data[idx] * mul)
      data[idx + 1] = clampByte(data[idx + 1] * mul)
      data[idx + 2] = clampByte(data[idx + 2] * mul)
    }
  }
}

function hash2d(ix: number, iy: number, seed: number): number {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h = h ^ (h >>> 16)
  return (h & 0x7fffffff) / 0x3fffffff - 1
}

function sampleSmoothNoise(x: number, y: number, seed: number): number {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = x - x0
  const fy = y - y0
  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)

  const n00 = hash2d(x0, y0, seed)
  const n10 = hash2d(x0 + 1, y0, seed)
  const n01 = hash2d(x0, y0 + 1, seed)
  const n11 = hash2d(x0 + 1, y0 + 1, seed)

  const nx0 = n00 + (n10 - n00) * u
  const nx1 = n01 + (n11 - n01) * u
  return nx0 + (nx1 - nx0) * v
}

function applyFilmGrain(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  intensity: number,
  roughness: number,
  previewScale: number,
) {
  if (intensity <= 0) return

  const iNorm = intensity / 100
  const rNorm = roughness / 100
  const invScale = previewScale > 0 ? 1 / previewScale : 1

  // Full-resolution grain clump size scales smoothly with roughness (1px fine -> 4px coarse)
  const clumpSize = 1.0 + rNorm * 3.0
  const fineFreq = 1.0 / (0.85 + rNorm * 0.75)
  const clumpFreq = 1.0 / clumpSize

  const coarseWeight = 0.32 + 0.56 * rNorm
  const fineWeight = 1.0 - coarseWeight * 0.65
  const amp = iNorm * (34 + 22 * rNorm)
  const chromaStrength = 0.1 + 0.16 * rNorm

  for (let y = 0; y < height; y++) {
    const ny = y * invScale
    const cy = ny * clumpFreq
    const fy = ny * fineFreq
    const rowOffset = y * width * 4

    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x * 4
      if (data[idx + 3] === 0) continue

      const nx = x * invScale
      const cx = nx * clumpFreq
      const fx = nx * fineFreq

      // Combine smooth clump noise + crisp micro-speckle for organic Gaussian-like film grain
      const coarse = sampleSmoothNoise(cx, cy, 17)
      const fine = sampleSmoothNoise(fx, fy, 73)
      const combined = coarse * coarseWeight + fine * fineWeight

      // Subtle analog emulsion color variation
      const chromaR = hash2d(Math.floor(fx), Math.floor(fy), 131) * chromaStrength
      const chromaB = hash2d(Math.floor(fx), Math.floor(fy), 257) * chromaStrength

      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]
      const lumNorm = (0.299 * r + 0.587 * g + 0.114 * b) / 255
      const tonalWeight = 0.42 + 0.58 * (4 * lumNorm * (1 - lumNorm))
      const baseDelta = combined * amp * tonalWeight

      data[idx] = clampByte(r + baseDelta + chromaR * amp * tonalWeight)
      data[idx + 1] = clampByte(g + baseDelta)
      data[idx + 2] = clampByte(b + baseDelta + chromaB * amp * tonalWeight)
    }
  }
}

function applySharpen(data: Uint8ClampedArray, width: number, height: number, amount: number) {
  if (amount <= 0 || width < 3 || height < 3) return
  const copy = new Uint8ClampedArray(data)
  const strength = (amount / 100) * 1.4
  const stride = width * 4

  for (let y = 1; y < height - 1; y++) {
    const rowOffset = y * stride
    for (let x = 1; x < width - 1; x++) {
      const idx = rowOffset + x * 4
      if (copy[idx + 3] === 0) continue

      for (let c = 0; c < 3; c++) {
        const center = copy[idx + c]
        const neighbors =
          copy[idx - 4 + c] +
          copy[idx + 4 + c] +
          copy[idx - stride + c] +
          copy[idx + stride + c]
        const laplacian = center * 4 - neighbors
        data[idx + c] = clampByte(center + laplacian * (strength * 0.45))
      }
    }
  }
}

/**
 * Draws source image at target dimensions onto a fresh Canvas and applies
 * blur, pixel adjustments, filter preset + intensity, opacity, and sharpening.
 */
export function renderProcessedCanvas(
  sourceImg: HTMLImageElement | HTMLCanvasElement,
  width: number,
  height: number,
  adj: ImageAdjustments,
  filter: FilterSettings,
  blurScale = 1,
  frame: FrameSettings = DEFAULT_FRAME,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return canvas

  const w = canvas.width
  const h = canvas.height

  // Prepare straightened base if straighten angle is non-zero
  let baseSource: HTMLImageElement | HTMLCanvasElement = sourceImg
  if (Math.abs(adj.straighten) >= 0.01) {
    const straightCanvas = document.createElement('canvas')
    straightCanvas.width = w
    straightCanvas.height = h
    const sCtx = straightCanvas.getContext('2d')
    if (sCtx) {
      drawStraightenedImage(sCtx, sourceImg, w, h, adj.straighten)
      baseSource = straightCanvas
    }
  }

  // Apply blur with edge padding so edges do not bleed transparency
  const scaledBlur = adj.blur * blurScale
  if (scaledBlur > 0.05) {
    const pad = Math.ceil(scaledBlur * 2)
    const blurCanvas = document.createElement('canvas')
    blurCanvas.width = w + pad * 2
    blurCanvas.height = h + pad * 2
    const bCtx = blurCanvas.getContext('2d')
    if (bCtx) {
      bCtx.drawImage(baseSource, 0, 0, blurCanvas.width, blurCanvas.height)
      bCtx.filter = `blur(${scaledBlur.toFixed(2)}px)`
      bCtx.drawImage(baseSource, pad, pad, w, h)
      bCtx.filter = 'none'
      ctx.drawImage(blurCanvas, pad, pad, w, h, 0, 0, w, h)
    } else {
      ctx.drawImage(baseSource, 0, 0, w, h)
    }
  } else {
    ctx.drawImage(baseSource, 0, 0, w, h)
  }

  const needsPixelPass =
    adj.brightness !== 0 ||
    adj.contrast !== 0 ||
    adj.saturation !== 0 ||
    adj.exposure !== 0 ||
    adj.temperature !== 0 ||
    adj.tint !== 0 ||
    adj.highlights !== 0 ||
    adj.shadows !== 0 ||
    adj.opacity !== 100 ||
    adj.invert ||
    adj.sharpness > 0 ||
    adj.detail > 0 ||
    adj.gradation !== 0 ||
    adj.grainIntensity > 0 ||
    adj.vignette > 0 ||
    (filter.preset !== 'none' && filter.intensity > 0)

  if (!needsPixelPass) {
    return frame.style !== 'none' ? applyFrameToCanvas(canvas, frame) : canvas
  }

  const imgData = ctx.getImageData(0, 0, w, h)
  const data = imgData.data

  const exposureMul = Math.pow(2, adj.exposure / 50)
  const brightnessOffset = adj.brightness * 1.4
  const contrastVal = adj.contrast * 1.28
  const contrastFactor =
    adj.contrast !== 0 ? (259 * (contrastVal + 255)) / (255 * (259 - contrastVal)) : 1
  const satFactor = 1 + adj.saturation / 100
  const tempShift = adj.temperature * 0.55
  const tintShift = adj.tint * 0.45
  const highlightAmt = adj.highlights * 1.1
  const shadowAmt = adj.shadows * 1.1
  const opacityMul = adj.opacity / 100
  const gradationStrength = (adj.gradation / 100) * 1.45
  const doFilter = filter.preset !== 'none' && filter.intensity > 0
  const filterRecipe = doFilter ? getFilterRecipe(filter.preset) : null
  const vigStrength = filterRecipe?.vignette ?? 0

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3]
    if (a === 0) continue

    let r = data[i]
    let g = data[i + 1]
    let b = data[i + 2]

    // 1. Exposure
    if (adj.exposure !== 0) {
      r *= exposureMul
      g *= exposureMul
      b *= exposureMul
    }

    // 2. Brightness
    if (adj.brightness !== 0) {
      r += brightnessOffset
      g += brightnessOffset
      b += brightnessOffset
    }

    // 3. Contrast
    if (adj.contrast !== 0) {
      r = contrastFactor * (r - 128) + 128
      g = contrastFactor * (g - 128) + 128
      b = contrastFactor * (b - 128) + 128
    }

    // 4. Highlights & Shadows (luminance-weighted)
    if (adj.highlights !== 0 || adj.shadows !== 0) {
      const lum = (0.299 * clampByte(r) + 0.587 * clampByte(g) + 0.114 * clampByte(b)) / 255
      if (adj.highlights !== 0 && lum > 0.45) {
        const weight = Math.pow((lum - 0.45) / 0.55, 1.35)
        const delta = highlightAmt * weight
        r += delta
        g += delta
        b += delta
      }
      if (adj.shadows !== 0 && lum < 0.55) {
        const weight = Math.pow((0.55 - lum) / 0.55, 1.35)
        const delta = shadowAmt * weight
        r += delta
        g += delta
        b += delta
      }
    }

    // 5. Temperature & Tint
    if (adj.temperature !== 0) {
      r += tempShift
      b -= tempShift
    }
    if (adj.tint !== 0) {
      g -= tintShift
      r += tintShift * 0.45
      b += tintShift * 0.45
    }

    // 6. Saturation
    if (adj.saturation !== 0) {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b
      r = lum + (r - lum) * satFactor
      g = lum + (g - lum) * satFactor
      b = lum + (b - lum) * satFactor
    }

    // 6b. Structure Gradation (luminance-preserving tonal gradation)
    // Negative: crisp S-curve contrast (deepens darks, brightens lights, anchors 0 & 255)
    // Positive: HDR tonal expansion (lifts shadow gradation, softens bright midtones)
    if (adj.gradation !== 0) {
      const cr = clampByte(r)
      const cg = clampByte(g)
      const cb = clampByte(b)
      const lum = (0.299 * cr + 0.587 * cg + 0.114 * cb) / 255
      if (lum > 0.001 && lum < 0.999) {
        const curveShift = gradationStrength * lum * (1 - lum) * (0.5 - lum)
        const newLum = Math.min(1, Math.max(0, lum + curveShift))
        const ratio = newLum / lum
        r = cr * ratio
        g = cg * ratio
        b = cb * ratio
      }
    }

    r = clampByte(r)
    g = clampByte(g)
    b = clampByte(b)

    // 7. Invert
    if (adj.invert) {
      r = 255 - r
      g = 255 - g
      b = 255 - b
    }

    // 8. Filter preset + intensity (with optional radial vignette)
    if (doFilter) {
      let vig = 1
      if (vigStrength > 0) {
        const px = (i / 4) % w
        const py = Math.floor(i / 4 / w)
        vig = getVignetteMultiplier(px, py, w, h, vigStrength)
      }
      const [fr, fg, fb] = applyFilterToRgb(r, g, b, filter.preset, filter.intensity, vig)
      r = fr
      g = fg
      b = fb
    }

    data[i] = r
    data[i + 1] = g
    data[i + 2] = b
    if (adj.opacity !== 100) {
      data[i + 3] = clampByte(a * opacityMul)
    }
  }

  // 9. Structure Detail, Sharpness, Vignette, & Film Grain
  if (adj.detail > 0) {
    applyStructureDetail(data, w, h, adj.detail, adj.gradation)
  }
  if (adj.sharpness > 0) {
    applySharpen(data, w, h, adj.sharpness)
  }
  if (adj.vignette > 0) {
    applyVignette(data, w, h, adj.vignette)
  }
  if (adj.grainIntensity > 0) {
    applyFilmGrain(data, w, h, adj.grainIntensity, adj.grainRoughness, blurScale)
  }

  ctx.putImageData(imgData, 0, 0)
  return frame.style !== 'none' ? applyFrameToCanvas(canvas, frame) : canvas
}

export async function renderProcessedCanvasAsync(
  sourceImg: HTMLImageElement | HTMLCanvasElement,
  width: number,
  height: number,
  adj: ImageAdjustments,
  filter: FilterSettings,
  blurScale = 1,
  frame: FrameSettings = DEFAULT_FRAME,
): Promise<HTMLCanvasElement> {
  const base = renderProcessedCanvas(sourceImg, width, height, adj, filter, blurScale, DEFAULT_FRAME)
  return frame.style !== 'none' ? await applyFrameToCanvasAsync(base, frame) : base
}

export async function renderProcessedDataUrl(
  src: string,
  width: number,
  height: number,
  adj: ImageAdjustments,
  filter: FilterSettings,
  frame: FrameSettings = DEFAULT_FRAME,
): Promise<string> {
  const imgEl = await loadHtmlImage(src)
  const canvas = await renderProcessedCanvasAsync(imgEl, width, height, adj, filter, 1, frame)
  return canvas.toDataURL('image/png')
}

export async function generateFilterThumbnails(
  src: string,
  size = 76,
  presetIds?: FilterPresetId[],
): Promise<Record<string, string>> {
  const imgEl = await loadHtmlImage(src)
  const ratio = imgEl.naturalWidth / Math.max(1, imgEl.naturalHeight)
  const w = ratio >= 1 ? size : Math.max(28, Math.round(size * ratio))
  const h = ratio >= 1 ? Math.max(28, Math.round(size / ratio)) : size

  const baseCanvas = document.createElement('canvas')
  baseCanvas.width = w
  baseCanvas.height = h
  const baseCtx = baseCanvas.getContext('2d')
  baseCtx?.drawImage(imgEl, 0, 0, w, h)

  const targetPresets = presetIds
    ? FILTER_PRESETS.filter((p) => presetIds.includes(p.id))
    : FILTER_PRESETS

  const result: Record<string, string> = {}
  for (const preset of targetPresets) {
    const canvas = renderProcessedCanvas(
      baseCanvas,
      w,
      h,
      DEFAULT_ADJUSTMENTS,
      { preset: preset.id, intensity: 100 },
    )
    result[preset.id] = canvas.toDataURL('image/jpeg', 0.78)
  }
  return result
}
