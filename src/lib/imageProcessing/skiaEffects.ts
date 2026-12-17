import {
  FilterMode,
  ImageFormat,
  MipmapMode,
  PaintStyle,
  Skia,
  StrokeCap,
  StrokeJoin,
  TileMode,
  BlendMode,
  type SkCanvas,
  type SkImage,
  type SkImageFilter,
  type SkShader,
} from '@shopify/react-native-skia'
import { File, Paths } from 'expo-file-system'
import type { ImageAdjustments, ImageState, MosaicPattern, MosaicStroke } from '@/types/editor'

// ─── Film Grain SkSL Shader ──────────────────────────────────────────────────
// Outputs +/- luma & subtle chroma emulsion grain centered around 0.5 gray for Overlay/SoftLight,
// or direct alpha-blended grain speckle when drawn with SrcOver.
const GRAIN_SKSL = `
uniform float2 resolution;
uniform float intensity;
uniform float roughness;

float hash21(float2 p, float seed) {
  float3 p3 = fract(float3(p.xyx) * 0.1031 + seed * 0.0173);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z) * 2.0 - 1.0;
}

float valueNoise(float2 p, float seed) {
  float2 i = floor(p);
  float2 f = fract(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i, seed);
  float b = hash21(i + float2(1.0, 0.0), seed);
  float c = hash21(i + float2(0.0, 1.0), seed);
  float d = hash21(i + float2(1.0, 1.0), seed);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

half4 main(float2 xy) {
  float iNorm = clamp(intensity / 100.0, 0.0, 1.0);
  if (iNorm <= 0.0) return half4(0.0);
  float rNorm = clamp(roughness / 100.0, 0.0, 1.0);

  float clumpSize = 1.0 + rNorm * 3.0;
  float fineFreq = 1.0 / (0.85 + rNorm * 0.75);
  float clumpFreq = 1.0 / clumpSize;

  float coarseW = 0.32 + 0.56 * rNorm;
  float fineW = 1.0 - coarseW * 0.65;

  float coarse = valueNoise(xy * clumpFreq, 17.0);
  float fine = valueNoise(xy * fineFreq, 73.0);
  float combined = coarse * coarseW + fine * fineW;

  float chromaStr = 0.1 + 0.16 * rNorm;
  float cr = hash21(floor(xy * fineFreq), 131.0) * chromaStr;
  float cb = hash21(floor(xy * fineFreq), 257.0) * chromaStr;

  float amp = iNorm * (0.20 + 0.14 * rNorm);
  float3 delta = float3(combined + cr, combined, combined + cb) * amp;
  float3 col = clamp(float3(0.5) + delta, 0.0, 1.0);
  return half4(col.r, col.g, col.b, half(iNorm * 0.75));
}
`

// ─── Mosaic Tiling SkSL Shader (Square / Triangle / Hexagon) ──────────────────
const MOSAIC_SKSL = `
uniform shader image;
uniform float2 resolution;
uniform float cellSize;
uniform float patternType;

half4 main(float2 xy) {
  float c = max(4.0, cellSize);
  float2 samplePt = xy;

  if (patternType < 0.5) {
    // Square grid
    samplePt = (floor(xy / c) + 0.5) * c;
  } else if (patternType < 1.5) {
    // Triangle grid
    float triH = max(4.0, c * 0.866);
    float halfW = c * 0.5;
    float row = floor(xy.y / triH);
    float col = floor(xy.x / halfW);
    float lx = (xy.x - col * halfW) / halfW;
    float ly = (xy.y - row * triH) / triH;
    float up = mod(row + col, 2.0) < 0.5 ? 1.0 : 0.0;
    float flip = 0.0;
    if (up > 0.5) {
      if (lx + ly < 1.0) flip = -1.0;
    } else {
      if (lx > ly) flip = 1.0;
    }
    float finalCol = col + flip;
    float finalUp = mod(row + finalCol, 2.0) < 0.5 ? 1.0 : 0.0;
    samplePt = float2(
      (finalCol + 0.5) * halfW,
      row * triH + (finalUp > 0.5 ? triH * 0.62 : triH * 0.38)
    );
  } else {
    // Pointy-top Hexagon grid
    float r = max(4.0, c * 0.6);
    float sqrt3 = 1.7320508;
    float qf = (sqrt3 / 3.0 * xy.x - 1.0 / 3.0 * xy.y) / r;
    float rf = (2.0 / 3.0 * xy.y) / r;
    float sf = -qf - rf;

    float rq = floor(qf + 0.5);
    float rr = floor(rf + 0.5);
    float rs = floor(sf + 0.5);

    float dq = abs(rq - qf);
    float dr = abs(rr - rf);
    float ds = abs(rs - sf);

    if (dq > dr && dq > ds) {
      rq = -rr - rs;
    } else if (dr > ds) {
      rr = -rq - rs;
    }
    samplePt = float2(r * sqrt3 * (rq + rr * 0.5), r * 1.5 * rr);
  }

  samplePt = clamp(samplePt, float2(0.5), max(float2(1.0), resolution - float2(0.5)));
  return image.eval(samplePt);
}
`

// ─── SVG Frame HSL Tinting SkSL Shader ────────────────────────────────────────
const SVG_TINT_SKSL = `
uniform shader svgTex;
uniform float3 baseHsl;
uniform float3 targetHsl;
uniform float tintMode; // 0 = solid, 1 = hsl

float3 rgb2hsl(float3 c) {
  float cmax = max(c.r, max(c.g, c.b));
  float cmin = min(c.r, min(c.g, c.b));
  float l = (cmax + cmin) * 0.5;
  float d = cmax - cmin;
  if (d < 0.0001) return float3(0.0, 0.0, l);
  float s = l > 0.5 ? d / (2.0 - cmax - cmin) : d / (cmax + cmin);
  float h = 0.0;
  if (cmax == c.r) h = (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0);
  else if (cmax == c.g) h = (c.b - c.r) / d + 2.0;
  else h = (c.r - c.g) / d + 4.0;
  return float3(h * 60.0, s, l);
}

float hue2rgb(float p, float q, float t) {
  float tt = t;
  if (tt < 0.0) tt += 1.0;
  if (tt > 1.0) tt -= 1.0;
  if (tt < 1.0 / 6.0) return p + (q - p) * 6.0 * tt;
  if (tt < 0.5) return q;
  if (tt < 2.0 / 3.0) return p + (q - p) * (2.0 / 3.0 - tt) * 6.0;
  return p;
}

float3 hsl2rgb(float3 hsl) {
  float s = hsl.y;
  float l = hsl.z;
  if (s <= 0.0001) return float3(l);
  float hn = mod(mod(hsl.x, 360.0) + 360.0, 360.0) / 360.0;
  float q = l < 0.5 ? l * (1.0 + s) : l + s - l * s;
  float p = 2.0 * l - q;
  return float3(
    hue2rgb(p, q, hn + 1.0 / 3.0),
    hue2rgb(p, q, hn),
    hue2rgb(p, q, hn - 1.0 / 3.0)
  );
}

half4 main(float2 xy) {
  half4 px = svgTex.eval(xy);
  if (px.a <= 0.001) return px;
  float3 rgb = clamp(float3(px.rgb) / float(px.a), 0.0, 1.0);

  if (tintMode < 0.5) {
    float3 solidRgb = hsl2rgb(targetHsl);
    return half4(half3(solidRgb) * px.a, px.a);
  }

  float dH = baseHsl.x;
  float dS = baseHsl.y;
  float dL = baseHsl.z;
  float tH = targetHsl.x;
  float tS = targetHsl.y;
  float tL = targetHsl.z;
  float deltaH = tH - dH;

  float3 hsl = rgb2hsl(rgb);
  float h = hsl.x;
  float s = hsl.y;
  float l = hsl.z;

  if (dL < 0.18) {
    if (s < 0.22 && l < 0.35) {
      float newL = clamp(tL + (l - dL) * 0.75, 0.03, 0.97);
      float3 outRgb = hsl2rgb(float3(tH, tS, newL));
      return half4(half3(outRgb) * px.a, px.a);
    } else if (s < 0.15 && l > 0.85 && tL > 0.72) {
      float3 outRgb = hsl2rgb(float3(tH, min(0.25, tS), 0.18));
      return half4(half3(outRgb) * px.a, px.a);
    }
    return px;
  }

  if (dL < 0.82 && s < 0.12 && l > 0.94) {
    if (tL >= 0.9) {
      float3 outRgb = hsl2rgb(float3(tH, tS * 0.2, 0.86));
      return half4(half3(outRgb) * px.a, px.a);
    }
    return px;
  }

  if (dL > 0.3 && tL > 0.2 && l < 0.16 && s < 0.35) {
    return px;
  }

  float newL = clamp(tL + (l - dL) * 0.85, 0.05, 0.97);
  float newH = tH;
  float newS = tS;
  if (dS < 0.18 || tS < 0.15) {
    newH = tH;
    float factor = s < 0.1 ? 0.95 : min(1.1, s / max(0.15, dS));
    newS = clamp(tS * factor, 0.0, 1.0);
  } else {
    newH = mod(h + deltaH + 360.0, 360.0);
    newS = clamp(s * (tS / max(0.2, dS)), 0.0, 1.0);
  }

  float3 outRgb = hsl2rgb(float3(newH, newS, newL));
  return half4(half3(outRgb) * px.a, px.a);
}
`

let _grainEffect: ReturnType<typeof Skia.RuntimeEffect.Make> | undefined
let _mosaicEffect: ReturnType<typeof Skia.RuntimeEffect.Make> | undefined
let _svgTintEffect: ReturnType<typeof Skia.RuntimeEffect.Make> | undefined

function safeMakeEffect(sksl: string) {
  try {
    return Skia.RuntimeEffect.Make(sksl)
  } catch {
    return null
  }
}

function getGrainEffect() {
  if (_grainEffect === undefined) _grainEffect = safeMakeEffect(GRAIN_SKSL)
  return _grainEffect
}

function getMosaicEffect() {
  if (_mosaicEffect === undefined) _mosaicEffect = safeMakeEffect(MOSAIC_SKSL)
  return _mosaicEffect
}

function getSvgTintEffect() {
  if (_svgTintEffect === undefined) _svgTintEffect = safeMakeEffect(SVG_TINT_SKSL)
  return _svgTintEffect
}

export function createGrainShader(width: number, height: number, intensity: number, roughness: number): SkShader | null {
  const eff = getGrainEffect()
  if (!eff || intensity <= 0) return null
  return eff.makeShader([Math.max(1, width), Math.max(1, height), intensity, roughness])
}

export function getMosaicCellSize(width: number, height: number, intensity: number): number {
  const baseDim = Math.max(200, Math.min(width, height))
  const minCell = Math.max(4, Math.round(baseDim * 0.008))
  const maxCell = Math.max(18, Math.round(baseDim * 0.09))
  const t = Math.min(100, Math.max(1, intensity)) / 100
  return Math.round(minCell + t * (maxCell - minCell))
}

export function createMosaicShader(
  skImage: SkImage,
  outW: number,
  outH: number,
  pattern: MosaicPattern,
  intensity: number,
): SkShader | null {
  const eff = getMosaicEffect()
  if (!eff) return null
  const imgW = skImage.width()
  const imgH = skImage.height()
  if (imgW <= 0 || imgH <= 0 || outW <= 0 || outH <= 0) return null

  const matrix = Skia.Matrix()
  matrix.scale(outW / imgW, outH / imgH)
  const imgShader = skImage.makeShaderOptions(
    TileMode.Clamp,
    TileMode.Clamp,
    FilterMode.Linear,
    MipmapMode.None,
    matrix,
  )
  const cell = getMosaicCellSize(outW, outH, intensity)
  const patternType = pattern === 'square' ? 0 : pattern === 'triangle' ? 1 : 2
  return eff.makeShaderWithChildren([outW, outH, cell, patternType], [imgShader])
}

export function hexToHslTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim()
  let r = 255
  let g = 255
  let b = 255
  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16) || 0
    g = parseInt(clean[1] + clean[1], 16) || 0
    b = parseInt(clean[2] + clean[2], 16) || 0
  } else if (clean.length >= 6) {
    r = parseInt(clean.slice(0, 2), 16) || 0
    g = parseInt(clean.slice(2, 4), 16) || 0
    b = parseInt(clean.slice(4, 6), 16) || 0
  }
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
  else if (max === gn) h = (bn - rn) / d + 2
  else h = (rn - gn) / d + 4
  return [h * 60, s, l]
}

export function createSvgTintShader(
  svgImage: SkImage,
  defaultColor: string | undefined,
  targetColor: string,
  tintMode: 'solid' | 'hsl' = 'hsl',
): SkShader | null {
  const eff = getSvgTintEffect()
  if (!eff) return null
  const baseHex = (defaultColor ?? '#ffffff').toLowerCase()
  const nextHex = targetColor.toLowerCase()
  if (baseHex === nextHex) return null
  const [bH, bS, bL] = hexToHslTuple(baseHex)
  const [tH, tS, tL] = hexToHslTuple(nextHex)
  const imgShader = svgImage.makeShaderOptions(
    TileMode.Clamp,
    TileMode.Clamp,
    FilterMode.Linear,
    MipmapMode.None,
  )
  return eff.makeShaderWithChildren(
    [bH, bS, bL, tH, tS, tL, tintMode === 'solid' ? 0 : 1],
    [imgShader],
  )
}

export function buildSkiaImageFilter(adjustments: ImageAdjustments): SkImageFilter | null {
  let current: SkImageFilter | null = null

  if (adjustments.blur > 0.05) {
    current = Skia.ImageFilter.MakeBlur(adjustments.blur, adjustments.blur, TileMode.Clamp, current)
  }

  // Combine sharpness + structure detail into a crisp 3x3 unsharp convolution pass
  const sharpAmt = (adjustments.sharpness / 100) * 1.1 + (adjustments.detail / 100) * 0.65
  if (sharpAmt > 0.01) {
    const kSide = -sharpAmt * 0.25
    const kCenter = 1 + sharpAmt
    current = Skia.ImageFilter.MakeMatrixConvolution(
      3,
      3,
      [0, kSide, 0, kSide, kCenter, kSide, 0, kSide, 0],
      1,
      0,
      1,
      1,
      TileMode.Clamp,
      false,
      current,
    )
  }

  return current
}

export function drawMosaicStrokesOnCanvas(
  canvas: SkCanvas,
  skImage: SkImage,
  strokes: MosaicStroke[],
  pattern: MosaicPattern,
  intensity: number,
  x: number,
  y: number,
  w: number,
  h: number,
  scale = 1,
) {
  if (strokes.length === 0 || w <= 0 || h <= 0) return
  const shader = createMosaicShader(skImage, w, h, pattern, intensity)
  if (!shader) return

  // Step 1: Isolate a layer for the mask + mosaic composite
  canvas.saveLayer()
  canvas.save()
  canvas.translate(x, y)

  // Draw mask strokes (add = white, erase = Clear)
  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue
    const pb = Skia.PathBuilder.Make()
    pb.moveTo(stroke.points[0].x * scale, stroke.points[0].y * scale)
    for (let i = 1; i < stroke.points.length; i++) {
      pb.lineTo(stroke.points[i].x * scale, stroke.points[i].y * scale)
    }
    const path = pb.build()
    const p = Skia.Paint()
    p.setStyle(PaintStyle.Stroke)
    p.setStrokeCap(StrokeCap.Round)
    p.setStrokeJoin(StrokeJoin.Round)
    p.setStrokeWidth(Math.max(4, stroke.size * scale))
    if (stroke.mode === 'erase') {
      p.setBlendMode(BlendMode.Clear)
      p.setColor(Skia.Color('rgba(0,0,0,0)'))
    } else {
      p.setColor(Skia.Color('#ffffff'))
    }
    canvas.drawPath(path, p)
  }

  // Step 2: Composite mosaic shader inside the mask using SrcIn
  const mosaicPaint = Skia.Paint()
  mosaicPaint.setShader(shader)
  mosaicPaint.setBlendMode(BlendMode.SrcIn)
  canvas.drawRect(Skia.XYWHRect(0, 0, w, h), mosaicPaint)
  canvas.restore()
  canvas.restore()
}

export async function bakeMosaicToFile(
  image: ImageState,
  strokes: MosaicStroke[],
  pattern: MosaicPattern,
  intensity: number,
): Promise<ImageState | null> {
  if (strokes.length === 0) return null
  const data = await Skia.Data.fromURI(image.src)
  const skImage = Skia.Image.MakeImageFromEncoded(data)
  if (!skImage) return null

  const surface = Skia.Surface.MakeOffscreen(image.width, image.height)
  if (!surface) return null
  const canvas = surface.getCanvas()
  canvas.drawImageRect(
    skImage,
    Skia.XYWHRect(0, 0, skImage.width(), skImage.height()),
    Skia.XYWHRect(0, 0, image.width, image.height),
    Skia.Paint(),
  )
  drawMosaicStrokesOnCanvas(
    canvas,
    skImage,
    strokes,
    pattern,
    intensity,
    0,
    0,
    image.width,
    image.height,
    1,
  )

  const snapshot = surface.makeImageSnapshot()
  const base64 = snapshot.encodeToBase64(ImageFormat.PNG, 100)
  const file = new File(Paths.cache, `pixora-mosaic-${Date.now()}.png`)
  file.write(base64, { encoding: 'base64' })
  return { src: file.uri, width: image.width, height: image.height }
}
