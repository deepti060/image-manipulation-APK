import { getFilterRecipe } from '@/lib/imageProcessing/filters'
import type { FilterSettings, ImageAdjustments } from '@/types/editor'

const IDENTITY: number[] = [
  1, 0, 0, 0, 0,
  0, 1, 0, 0, 0,
  0, 0, 1, 0, 0,
  0, 0, 0, 1, 0,
]

function multiplyMatrices(a: number[], b: number[]): number[] {
  const out = new Array<number>(20).fill(0)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      let sum = 0
      for (let k = 0; k < 4; k++) {
        sum += a[row * 5 + k] * b[k * 5 + col]
      }
      if (col === 4) {
        sum += a[row * 5 + 4]
      }
      out[row * 5 + col] = sum
    }
  }
  return out
}

function lerpMatrix(a: number[], b: number[], t: number): number[] {
  return a.map((v, i) => v + (b[i] - v) * t)
}

function saturationMatrix(s: number): number[] {
  const inv = 1 - s
  const r = 0.2126 * inv
  const g = 0.7152 * inv
  const b = 0.0722 * inv
  return [
    r + s, g, b, 0, 0,
    r, g + s, b, 0, 0,
    r, g, b + s, 0, 0,
    0, 0, 0, 1, 0,
  ]
}

function contrastMatrix(c: number): number[] {
  const t = (1 - c) * 0.5
  return [
    c, 0, 0, 0, t,
    0, c, 0, 0, t,
    0, 0, c, 0, t,
    0, 0, 0, 1, 0,
  ]
}

function brightnessMatrix(b: number): number[] {
  return [
    1, 0, 0, 0, b,
    0, 1, 0, 0, b,
    0, 0, 1, 0, b,
    0, 0, 0, 1, 0,
  ]
}

function sepiaMatrix(amount: number): number[] {
  const sepia = [
    0.393, 0.769, 0.189, 0, 0,
    0.349, 0.686, 0.168, 0, 0,
    0.272, 0.534, 0.131, 0, 0,
    0, 0, 0, 1, 0,
  ]
  return lerpMatrix(IDENTITY, sepia, amount)
}

/**
 * Builds a 4x5 Skia ColorMatrix combining adjustments + active filter recipe.
 */
export function buildSkiaColorMatrix(
  adjustments: ImageAdjustments,
  filter: FilterSettings,
): number[] {
  let m = [...IDENTITY]

  // 1. Exposure + Brightness
  const expGain = Math.pow(2, adjustments.exposure / 65)
  if (expGain !== 1) {
    m = multiplyMatrices(
      [
        expGain, 0, 0, 0, 0,
        0, expGain, 0, 0, 0,
        0, 0, expGain, 0, 0,
        0, 0, 0, 1, 0,
      ],
      m,
    )
  }

  if (adjustments.brightness !== 0) {
    m = multiplyMatrices(brightnessMatrix(adjustments.brightness / 200), m)
  }

  // 2. Contrast + Gradation
  const contrastFactor = 1 + adjustments.contrast / 100 + adjustments.gradation / 180
  if (Math.abs(contrastFactor - 1) > 0.001) {
    m = multiplyMatrices(contrastMatrix(Math.max(0.1, contrastFactor)), m)
  }

  // 3. Saturation
  const satFactor = Math.max(0, 1 + adjustments.saturation / 100)
  if (Math.abs(satFactor - 1) > 0.001) {
    m = multiplyMatrices(saturationMatrix(satFactor), m)
  }

  // 4. Temperature & Tint
  const temp = adjustments.temperature / 100
  const tint = adjustments.tint / 100
  if (temp !== 0 || tint !== 0) {
    m = multiplyMatrices(
      [
        1 + temp * 0.18, 0, 0, 0, temp * 0.04,
        0, 1 - tint * 0.14, 0, 0, -tint * 0.03,
        0, 0, 1 - temp * 0.18, 0, -temp * 0.04,
        0, 0, 0, 1, 0,
      ],
      m,
    )
  }

  // 5. Highlights / Shadows approximation
  if (adjustments.shadows !== 0 || adjustments.highlights !== 0) {
    const lift = adjustments.shadows / 400
    const hlGain = 1 + adjustments.highlights / 250
    m = multiplyMatrices(
      [
        hlGain, 0, 0, 0, lift,
        0, hlGain, 0, 0, lift,
        0, 0, hlGain, 0, lift,
        0, 0, 0, 1, 0,
      ],
      m,
    )
  }

  // 6. Invert
  if (adjustments.invert) {
    m = multiplyMatrices(
      [
        -1, 0, 0, 0, 1,
        0, -1, 0, 0, 1,
        0, 0, -1, 0, 1,
        0, 0, 0, 1, 0,
      ],
      m,
    )
  }

  // 7. Filter Recipe
  const recipe = getFilterRecipe(filter.preset)
  if (recipe && filter.intensity > 0) {
    let fm = [...IDENTITY]

    if (recipe.bwWeights) {
      const [wr, wg, wb] = recipe.bwWeights
      fm = multiplyMatrices(
        [
          wr, wg, wb, 0, 0,
          wr, wg, wb, 0, 0,
          wr, wg, wb, 0, 0,
          0, 0, 0, 1, 0,
        ],
        fm,
      )
    }

    if (recipe.sepia) {
      fm = multiplyMatrices(sepiaMatrix(recipe.sepia), fm)
    }

    if (recipe.sat !== undefined && recipe.sat !== 1) {
      fm = multiplyMatrices(saturationMatrix(recipe.sat), fm)
    }

    if (recipe.brightness) {
      fm = multiplyMatrices(brightnessMatrix(recipe.brightness / 255), fm)
    }

    if (recipe.gain) {
      const [gr, gg, gb] = recipe.gain
      fm = multiplyMatrices(
        [
          gr, 0, 0, 0, 0,
          0, gg, 0, 0, 0,
          0, 0, gb, 0, 0,
          0, 0, 0, 1, 0,
        ],
        fm,
      )
    }

    if (recipe.offset) {
      const [or, og, ob] = recipe.offset
      fm = multiplyMatrices(
        [
          1, 0, 0, 0, or / 255,
          0, 1, 0, 0, og / 255,
          0, 0, 1, 0, ob / 255,
          0, 0, 0, 1, 0,
        ],
        fm,
      )
    }

    if (recipe.contrast && recipe.contrast !== 1) {
      fm = multiplyMatrices(contrastMatrix(recipe.contrast), fm)
    }

    if (recipe.fadeFloor && recipe.fadeFloor > 0) {
      const floor = recipe.fadeFloor / 255
      const scale = 1 - floor
      fm = multiplyMatrices(
        [
          scale, 0, 0, 0, floor,
          0, scale, 0, 0, floor,
          0, 0, scale, 0, floor,
          0, 0, 0, 1, 0,
        ],
        fm,
      )
    }

    const t = Math.max(0, Math.min(1, filter.intensity / 100))
    const blended = lerpMatrix(IDENTITY, fm, t)
    m = multiplyMatrices(blended, m)
  }

  // 8. Opacity
  const alpha = Math.max(0.1, Math.min(1, adjustments.opacity / 100))
  m[18] *= alpha

  return m
}
