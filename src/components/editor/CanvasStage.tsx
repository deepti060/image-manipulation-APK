import {
  Blur,
  Canvas,
  ColorMatrix,
  DashPathEffect,
  Group,
  Image as SkiaImage,
  ImageSVG,
  Line,
  LinearGradient,
  Paint,
  Path,
  RadialGradient,
  Rect,
  RoundedRect,
  Shadow,
  Skia,
  Text as SkiaText,
  matchFont,
  useCanvasRef,
  useImage,
  useSVG,
  vec,
} from '@shopify/react-native-skia'
import { Maximize2, Minus, Plus } from 'lucide-react-native'
import React, { useEffect, useMemo, useState } from 'react'
import { Platform, Pressable, Text, View, type LayoutChangeEvent } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { runOnJS } from 'react-native-reanimated'
import type { SAMPLE_IMAGE_LIST } from '@/lib/assets'
import { getCropShapeSvgPath, isRectangularCropShape } from '@/lib/cropShapes'
import { FRAME_SVG_ASSETS } from '@/lib/frameSvgAssets'
import { getFrameOptionById } from '@/lib/imageProcessing/framesCatalog'
import { buildSkiaColorMatrix } from '@/lib/imageProcessing/skiaColorMatrix'
import { getShapeSvgPath, getStrokeDashArray } from '@/lib/shapes'
import { useEditorStore } from '@/store/editorStore'
import { EmptyUploadStage } from './EmptyUploadStage'

type MosaicStroke = {
  points: { x: number; y: number }[]
  size: number
  mode: 'add' | 'erase'
  tick: number
}

type CanvasStageProps = {
  canvasRef: ReturnType<typeof useCanvasRef>
  onPickGallery: () => void
  onPickCamera: () => void
  onSelectSample: (sample: (typeof SAMPLE_IMAGE_LIST)[number]) => void
}

export function CanvasStage({
  canvasRef,
  onPickGallery,
  onPickCamera,
  onSelectSample,
}: CanvasStageProps) {
  const image = useEditorStore((s) => s.image)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const texts = useEditorStore((s) => s.texts)
  const shapes = useEditorStore((s) => s.shapes)
  const selectedId = useEditorStore((s) => s.selectedId)
  const zoom = useEditorStore((s) => s.zoom)
  const isComparing = useEditorStore((s) => s.isComparing)
  const isCropping = useEditorStore((s) => s.isCropping)
  const cropShape = useEditorStore((s) => s.cropShape)
  const cropAspect = useEditorStore((s) => s.cropAspect)
  const cropCornerRadius = useEditorStore((s) => s.cropCornerRadius)
  const cropRegion = useEditorStore((s) => s.cropRegion)
  const isMosaicMode = useEditorStore((s) => s.isMosaicMode)
  const mosaicPattern = useEditorStore((s) => s.mosaicPattern)
  const mosaicBrushMode = useEditorStore((s) => s.mosaicBrushMode)
  const mosaicBrushSize = useEditorStore((s) => s.mosaicBrushSize)
  const mosaicIntensity = useEditorStore((s) => s.mosaicIntensity)
  const mosaicApplyTick = useEditorStore((s) => s.mosaicApplyTick)
  const mosaicResetTick = useEditorStore((s) => s.mosaicResetTick)

  const setSelectedId = useEditorStore((s) => s.setSelectedId)
  const setZoom = useEditorStore((s) => s.setZoom)
  const setCropRegion = useEditorStore((s) => s.setCropRegion)
  const setIsMosaicMode = useEditorStore((s) => s.setIsMosaicMode)
  const updateText = useEditorStore((s) => s.updateText)
  const updateShape = useEditorStore((s) => s.updateShape)

  const [stageSize, setStageSize] = useState({ width: 320, height: 320 })
  const [mosaicStrokes, setMosaicStrokes] = useState<MosaicStroke[]>([])
  const [cropDragMode, setCropDragMode] = useState<'move' | 'nw' | 'ne' | 'sw' | 'se' | null>(null)
  const [gestureBase, setGestureBase] = useState<{
    width: number
    height: number
    fontSize: number
    rotation: number
    zoom: number
  } | null>(null)
  const skiaImage = useImage(image?.src ?? null)
  const frameOpt = getFrameOptionById(frame.style)
  const frameSvgAsset = frameOpt?.svgPath ? FRAME_SVG_ASSETS[frameOpt.svgPath] : undefined
  const frameSvg = useSVG(frameSvgAsset ?? null)

  const visibleMosaicStrokes = useMemo(
    () => mosaicStrokes.filter((s) => s.tick === mosaicResetTick),
    [mosaicStrokes, mosaicResetTick],
  )

  useEffect(() => {
    if (mosaicApplyTick > 0) {
      setIsMosaicMode(false)
    }
  }, [mosaicApplyTick, setIsMosaicMode])

  const colorMatrix = useMemo(
    () => buildSkiaColorMatrix(adjustments, filter),
    [adjustments, filter],
  )

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout
    if (width > 0 && height > 0) {
      setStageSize({ width, height })
    }
  }

  const layout = useMemo(() => {
    if (!image) {
      return { left: 0, top: 0, displayW: 0, displayH: 0, scale: 1 }
    }
    const pad = 24
    const availW = Math.max(80, stageSize.width - pad * 2)
    const availH = Math.max(80, stageSize.height - pad * 2)
    const fitScale = Math.min(availW / image.width, availH / image.height)
    const scale = zoom === 'fit' ? fitScale : fitScale * zoom
    const displayW = image.width * scale
    const displayH = image.height * scale
    const left = (stageSize.width - displayW) / 2
    const top = (stageSize.height - displayH) / 2
    return { left, top, displayW, displayH, scale }
  }, [image, stageSize, zoom])

  const handleTapAt = (tapX: number, tapY: number) => {
    if (!image || layout.scale <= 0) return
    const imgX = (tapX - layout.left) / layout.scale
    const imgY = (tapY - layout.top) / layout.scale

    for (let i = texts.length - 1; i >= 0; i--) {
      const t = texts[i]
      const h = Math.max(24, t.fontSize * 1.4)
      if (imgX >= t.x && imgX <= t.x + t.width && imgY >= t.y && imgY <= t.y + h) {
        setSelectedId(t.id)
        return
      }
    }

    for (let i = shapes.length - 1; i >= 0; i--) {
      const s = shapes[i]
      if (imgX >= s.x && imgX <= s.x + s.width && imgY >= s.y && imgY <= s.y + s.height) {
        setSelectedId(s.id)
        return
      }
    }

    setSelectedId(null)
  }

  const handlePanStart = (x: number, y: number) => {
    if (isMosaicMode && image && layout.scale > 0) {
      const imgX = (x - layout.left) / layout.scale
      const imgY = (y - layout.top) / layout.scale
      setMosaicStrokes((prev) => [
        ...prev.filter((s) => s.tick === mosaicResetTick),
        {
          points: [{ x: imgX, y: imgY }],
          size: mosaicBrushSize / layout.scale,
          mode: mosaicBrushMode,
          tick: mosaicResetTick,
        },
      ])
      return
    }

    if (isCropping && cropRegion && layout.scale > 0) {
      const left = layout.left + cropRegion.x * layout.scale
      const top = layout.top + cropRegion.y * layout.scale
      const right = left + cropRegion.width * layout.scale
      const bottom = top + cropRegion.height * layout.scale
      const hitR = 26
      const near = (ax: number, ay: number) => Math.hypot(x - ax, y - ay) <= hitR

      if (near(left, top)) setCropDragMode('nw')
      else if (near(right, top)) setCropDragMode('ne')
      else if (near(left, bottom)) setCropDragMode('sw')
      else if (near(right, bottom)) setCropDragMode('se')
      else setCropDragMode('move')
    } else {
      setCropDragMode(null)
    }
  }

  const handlePanChange = (x: number, y: number, dx: number, dy: number) => {
    if (!image || layout.scale <= 0) return

    if (isMosaicMode) {
      const imgX = (x - layout.left) / layout.scale
      const imgY = (y - layout.top) / layout.scale
      setMosaicStrokes((prev) => {
        if (prev.length === 0) return prev
        const next = [...prev]
        const last = next[next.length - 1]
        next[next.length - 1] = {
          ...last,
          points: [...last.points, { x: imgX, y: imgY }],
        }
        return next
      })
      return
    }

    if (isCropping && cropRegion) {
      const imgDx = dx / layout.scale
      const imgDy = dy / layout.scale
      const mode = cropDragMode ?? 'move'
      const minSize = 24

      if (mode === 'move') {
        const nextX = Math.max(0, Math.min(image.width - cropRegion.width, cropRegion.x + imgDx))
        const nextY = Math.max(0, Math.min(image.height - cropRegion.height, cropRegion.y + imgDy))
        setCropRegion({ ...cropRegion, x: nextX, y: nextY })
        return
      }

      let { x: rx, y: ry, width: rw, height: rh } = cropRegion
      if (mode === 'nw') {
        const nx = Math.max(0, Math.min(rx + rw - minSize, rx + imgDx))
        const ny = Math.max(0, Math.min(ry + rh - minSize, ry + imgDy))
        rw += rx - nx
        rh += ry - ny
        rx = nx
        ry = ny
      } else if (mode === 'ne') {
        const ny = Math.max(0, Math.min(ry + rh - minSize, ry + imgDy))
        rw = Math.max(minSize, Math.min(image.width - rx, rw + imgDx))
        rh += ry - ny
        ry = ny
      } else if (mode === 'sw') {
        const nx = Math.max(0, Math.min(rx + rw - minSize, rx + imgDx))
        rw += rx - nx
        rx = nx
        rh = Math.max(minSize, Math.min(image.height - ry, rh + imgDy))
      } else if (mode === 'se') {
        rw = Math.max(minSize, Math.min(image.width - rx, rw + imgDx))
        rh = Math.max(minSize, Math.min(image.height - ry, rh + imgDy))
      }

      if (cropAspect && cropAspect > 0) {
        rh = Math.max(minSize, Math.min(image.height - ry, rw / cropAspect))
        rw = Math.max(minSize, Math.min(image.width - rx, rh * cropAspect))
      }

      setCropRegion({ x: rx, y: ry, width: rw, height: rh })
      return
    }

    if (selectedId) {
      const imgDx = dx / layout.scale
      const imgDy = dy / layout.scale
      const txt = texts.find((t) => t.id === selectedId)
      if (txt) {
        updateText(txt.id, { x: txt.x + imgDx, y: txt.y + imgDy }, false)
        return
      }
      const shp = shapes.find((s) => s.id === selectedId)
      if (shp) {
        updateShape(shp.id, { x: shp.x + imgDx, y: shp.y + imgDy }, false)
      }
    }
  }

  const tapGesture = Gesture.Tap().onEnd((e) => {
    runOnJS(handleTapAt)(e.x, e.y)
  })

  const panGesture = Gesture.Pan()
    .onStart((e) => {
      runOnJS(handlePanStart)(e.x, e.y)
    })
    .onChange((e) => {
      runOnJS(handlePanChange)(e.x, e.y, e.changeX, e.changeY)
    })

  const captureGestureBase = () => {
    const txt = texts.find((t) => t.id === selectedId)
    if (txt) {
      setGestureBase({
        width: txt.width,
        height: 0,
        fontSize: txt.fontSize,
        rotation: txt.rotation,
        zoom: zoom === 'fit' ? 1 : zoom,
      })
      return
    }
    const shp = shapes.find((s) => s.id === selectedId)
    if (shp) {
      setGestureBase({
        width: shp.width,
        height: shp.height,
        fontSize: 0,
        rotation: shp.rotation,
        zoom: zoom === 'fit' ? 1 : zoom,
      })
      return
    }
    setGestureBase({
      width: 0,
      height: 0,
      fontSize: 0,
      rotation: 0,
      zoom: zoom === 'fit' ? 1 : zoom,
    })
  }

  const handlePinchUpdate = (scale: number) => {
    if (!gestureBase) return
    if (selectedId) {
      const txt = texts.find((t) => t.id === selectedId)
      if (txt) {
        updateText(
          txt.id,
          {
            fontSize: Math.max(12, Math.min(200, Math.round(gestureBase.fontSize * scale))),
            width: Math.max(40, Math.round(gestureBase.width * scale)),
          },
          false,
        )
        return
      }
      const shp = shapes.find((s) => s.id === selectedId)
      if (shp) {
        updateShape(
          shp.id,
          {
            width: Math.max(20, Math.round(gestureBase.width * scale)),
            height: Math.max(10, Math.round(gestureBase.height * scale)),
          },
          false,
        )
        return
      }
    }
    if (!isCropping && !isMosaicMode) {
      setZoom(Math.max(0.5, Math.min(3, gestureBase.zoom * scale)))
    }
  }

  const handleRotationUpdate = (rad: number) => {
    if (!gestureBase || !selectedId) return
    const deg = Math.round(gestureBase.rotation + (rad * 180) / Math.PI)
    const txt = texts.find((t) => t.id === selectedId)
    if (txt) {
      updateText(txt.id, { rotation: deg }, false)
      return
    }
    const shp = shapes.find((s) => s.id === selectedId)
    if (shp) {
      updateShape(shp.id, { rotation: deg }, false)
    }
  }

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      runOnJS(captureGestureBase)()
    })
    .onUpdate((e) => {
      runOnJS(handlePinchUpdate)(e.scale)
    })

  const rotationGesture = Gesture.Rotation()
    .onStart(() => {
      runOnJS(captureGestureBase)()
    })
    .onUpdate((e) => {
      runOnJS(handleRotationUpdate)(e.rotation)
    })

  const twoFingerGesture = Gesture.Simultaneous(pinchGesture, rotationGesture)
  const composedGesture = Gesture.Race(twoFingerGesture, panGesture, tapGesture)

  if (!image) {
    return (
      <EmptyUploadStage
        onPickGallery={onPickGallery}
        onPickCamera={onPickCamera}
        onSelectSample={onSelectSample}
      />
    )
  }

  const hasFrame = !isComparing && frame.style !== 'none'
  const isPolaroid = hasFrame && frame.style.startsWith('polaroid')
  const isShadowFrame = hasFrame && frame.style.startsWith('shadow')
  const isFilmFrame = hasFrame && frame.style.startsWith('film')

  const framePad = hasFrame
    ? isPolaroid
      ? Math.round((Math.min(layout.displayW, layout.displayH) * frame.outerSize) / 100)
      : isShadowFrame
        ? Math.round((Math.min(layout.displayW, layout.displayH) * frame.shadowBorderSize) / 100)
        : Math.round((Math.min(layout.displayW, layout.displayH) * frame.thickness) / 100)
    : 0

  const bottomExtra = isPolaroid
    ? Math.round((layout.displayH * frame.captionSize) / 1000)
    : 0

  const frameX = layout.left - framePad
  const frameY = layout.top - framePad
  const frameW = layout.displayW + framePad * 2
  const frameH = layout.displayH + framePad * 2 + bottomExtra

  const shadowRad = (frame.shadowAngle * Math.PI) / 180
  const shadowDx = Math.cos(shadowRad) * frame.shadowDistance
  const shadowDy = Math.sin(shadowRad) * frame.shadowDistance

  const baseFontFamily = Platform.select({ ios: 'Helvetica', default: 'sans-serif' })

  const selectedShape = shapes.find((s) => s.id === selectedId)
  const selectedText = texts.find((t) => t.id === selectedId)

  const cropPath =
    isCropping && cropRegion && !isRectangularCropShape(cropShape)
      ? Skia.Path.MakeFromSVGString(
          getCropShapeSvgPath(
            cropShape,
            layout.left + cropRegion.x * layout.scale,
            layout.top + cropRegion.y * layout.scale,
            cropRegion.width * layout.scale,
            cropRegion.height * layout.scale,
            cropCornerRadius * layout.scale,
          ),
        )
      : null

  return (
    <View onLayout={onLayout} className="relative flex-1 bg-slate-100 dark:bg-[#0b0d12]">
      <GestureDetector gesture={composedGesture}>
        <Canvas ref={canvasRef} style={{ flex: 1 }}>
          {/* Frame Background */}
          {hasFrame && !(isShadowFrame && frame.transparentBorder) ? (
            <Group>
              <RoundedRect
                x={frameX}
                y={frameY}
                width={frameW}
                height={frameH}
                r={isPolaroid ? frame.polaroidRadius : frame.cornerRadius}
                color={frame.color}
              >
                {frameOpt?.previewKind === 'gradient' ? (
                  <LinearGradient
                    start={vec(frameX, frameY)}
                    end={vec(frameX + frameW, frameY + frameH)}
                    colors={[frame.color, frameOpt.accentColor ?? '#0ea5e9']}
                  />
                ) : null}
                {isShadowFrame ? (
                  <Shadow
                    dx={shadowDx}
                    dy={shadowDy}
                    blur={Math.max(4, frame.shadowIntensity * 0.4)}
                    color={frame.shadowColor}
                  />
                ) : null}
              </RoundedRect>

              {/* Polaroid inner mat */}
              {isPolaroid && frame.innerSize > 0 ? (
                <Rect
                  x={layout.left - Math.round(frame.innerSize * 0.25)}
                  y={layout.top - Math.round(frame.innerSize * 0.25)}
                  width={layout.displayW + Math.round(frame.innerSize * 0.5)}
                  height={layout.displayH + Math.round(frame.innerSize * 0.5)}
                  color={frame.innerColor}
                />
              ) : null}

              {/* Double or Dashed accent line */}
              {(frameOpt?.previewKind === 'double' || frameOpt?.previewKind === 'dashed') &&
              framePad > 3 ? (
                <RoundedRect
                  x={frameX + framePad * 0.45}
                  y={frameY + framePad * 0.45}
                  width={frameW - framePad * 0.9}
                  height={frameH - framePad * 0.9}
                  r={Math.max(0, frame.cornerRadius - 4)}
                  color={frameOpt.accentColor ?? '#0f172a'}
                  style="stroke"
                  strokeWidth={1.5}
                >
                  {frameOpt.previewKind === 'dashed' ? (
                    <DashPathEffect intervals={[6, 4]} />
                  ) : null}
                </RoundedRect>
              ) : null}

              {/* Film strip sprockets */}
              {isFilmFrame && framePad >= 6 ? (
                <Group>
                  {Array.from({ length: 8 }).map((_, idx) => {
                    const holeW = Math.max(4, framePad * 0.45)
                    const stepX = frameW / 8
                    const hx = frameX + stepX * idx + stepX * 0.28
                    return (
                      <Group key={idx}>
                        <RoundedRect
                          x={hx}
                          y={frameY + framePad * 0.25}
                          width={holeW}
                          height={framePad * 0.5}
                          r={1.5}
                          color="#f8fafc"
                        />
                        <RoundedRect
                          x={hx}
                          y={frameY + frameH - framePad * 0.75}
                          width={holeW}
                          height={framePad * 0.5}
                          r={1.5}
                          color="#f8fafc"
                        />
                      </Group>
                    )
                  })}
                </Group>
              ) : null}
            </Group>
          ) : null}

          {/* Photo Layer */}
          {skiaImage ? (
            <Group
              origin={vec(layout.left + layout.displayW / 2, layout.top + layout.displayH / 2)}
              transform={[
                {
                  rotate: isComparing ? 0 : (adjustments.straighten * Math.PI) / 180,
                },
              ]}
            >
              <SkiaImage
                image={skiaImage}
                x={layout.left}
                y={layout.top}
                width={layout.displayW}
                height={layout.displayH}
                fit="fill"
              >
                {!isComparing ? (
                  <Paint>
                    <ColorMatrix matrix={colorMatrix} />
                    {adjustments.blur > 0 ? (
                      <Blur blur={adjustments.blur} mode="clamp" />
                    ) : null}
                  </Paint>
                ) : null}
              </SkiaImage>

              {/* Mosaic Brush Strokes (Blurred + Tiled Grid) */}
              {!isComparing &&
                visibleMosaicStrokes
                  .filter((s) => s.mode === 'add')
                  .map((stroke, idx) => {
                    const d = stroke.points
                      .map((pt, i) => {
                        const sx = (layout.left + pt.x * layout.scale).toFixed(1)
                        const sy = (layout.top + pt.y * layout.scale).toFixed(1)
                        return `${i === 0 ? 'M' : 'L'} ${sx} ${sy}`
                      })
                      .join(' ')
                    const p = d ? Skia.Path.MakeFromSVGString(d) : null
                    if (!p) return null
                    const strokeW = Math.max(8, stroke.size * layout.scale)
                    const blurAmt = Math.max(4, (mosaicIntensity / 100) * 18)
                    return (
                      <Group key={idx} clip={p}>
                        <SkiaImage
                          image={skiaImage}
                          x={layout.left}
                          y={layout.top}
                          width={layout.displayW}
                          height={layout.displayH}
                          fit="fill"
                        >
                          <Paint>
                            <ColorMatrix matrix={colorMatrix} />
                            <Blur blur={blurAmt} mode="clamp" />
                          </Paint>
                        </SkiaImage>
                        <Path
                          path={p}
                          style="stroke"
                          strokeWidth={strokeW}
                          strokeCap="round"
                          strokeJoin="round"
                          color={
                            mosaicPattern === 'hexagon'
                              ? 'rgba(255,255,255,0.12)'
                              : mosaicPattern === 'triangle'
                                ? 'rgba(15,23,42,0.12)'
                                : 'rgba(148,163,184,0.16)'
                          }
                        >
                          <DashPathEffect intervals={[Math.max(4, mosaicIntensity * 0.35), 2]} />
                        </Path>
                      </Group>
                    )
                  })}

              {/* Vignette Overlay */}
              {!isComparing && adjustments.vignette > 0 ? (
                <Rect
                  x={layout.left}
                  y={layout.top}
                  width={layout.displayW}
                  height={layout.displayH}
                >
                  <RadialGradient
                    c={vec(layout.left + layout.displayW / 2, layout.top + layout.displayH / 2)}
                    r={Math.max(layout.displayW, layout.displayH) * 0.72}
                    colors={[
                      'rgba(0,0,0,0)',
                      `rgba(0,0,0,${(adjustments.vignette / 100) * 0.78})`,
                    ]}
                  />
                </Rect>
              ) : null}
            </Group>
          ) : null}

          {/* SVG Frame Overlay */}
          {hasFrame && frameSvg ? (
            <ImageSVG svg={frameSvg} x={frameX} y={frameY} width={frameW} height={frameH} />
          ) : null}

          {/* Vector Shapes */}
          {!isComparing &&
            shapes.map((shape) => {
              const sx = layout.left + shape.x * layout.scale
              const sy = layout.top + shape.y * layout.scale
              const sw = Math.max(10, shape.width * layout.scale)
              const sh = Math.max(10, shape.height * layout.scale)
              const svgStr = getShapeSvgPath(shape.type, sw, sh, sx, sy)
              const skPath = Skia.Path.MakeFromSVGString(svgStr)
              if (!skPath) return null
              const dash = getStrokeDashArray(shape.strokeStyle, shape.strokeWidth)
              return (
                <Group
                  key={shape.id}
                  origin={vec(sx + sw / 2, sy + sh / 2)}
                  transform={[{ rotate: (shape.rotation * Math.PI) / 180 }]}
                >
                  {shape.fill !== 'transparent' ? (
                    <Path path={skPath} color={shape.fill} style="fill" />
                  ) : null}
                  {shape.strokeWidth > 0 && shape.stroke !== 'transparent' ? (
                    <Path
                      path={skPath}
                      color={shape.stroke}
                      style="stroke"
                      strokeWidth={Math.max(1, shape.strokeWidth * layout.scale)}
                    >
                      {dash ? <DashPathEffect intervals={dash} /> : null}
                    </Path>
                  ) : null}
                </Group>
              )
            })}

          {/* Text Overlays */}
          {!isComparing &&
            texts.map((t) => {
              const fontSize = Math.max(10, Math.round(t.fontSize * layout.scale))
              const font = matchFont({
                fontFamily: t.fontFamily || baseFontFamily,
                fontSize,
                fontStyle: t.fontStyle === 'italic' ? 'italic' : 'normal',
                fontWeight: t.fontWeight === 'bold' ? 'bold' : 'normal',
              })
              const tx = layout.left + t.x * layout.scale
              const ty = layout.top + t.y * layout.scale + fontSize
              const tw = t.width * layout.scale
              return (
                <Group
                  key={t.id}
                  origin={vec(tx + tw / 2, ty - fontSize / 2)}
                  transform={[{ rotate: (t.rotation * Math.PI) / 180 }]}
                >
                  <SkiaText
                    x={tx}
                    y={ty}
                    text={t.text}
                    font={font}
                    color={t.fill}
                    opacity={t.opacity / 100}
                  >
                    {t.shadow.enabled ? (
                      <Shadow
                        dx={t.shadow.offsetX}
                        dy={t.shadow.offsetY}
                        blur={t.shadow.blur}
                        color={t.shadow.color}
                      />
                    ) : null}
                  </SkiaText>
                  {t.underline ? (
                    <Line
                      p1={vec(tx, ty + 3)}
                      p2={vec(tx + Math.min(tw, t.text.length * fontSize * 0.55), ty + 3)}
                      color={t.fill}
                      strokeWidth={Math.max(1.5, fontSize * 0.07)}
                    />
                  ) : null}
                </Group>
              )
            })}

          {/* Selection Outline */}
          {!isComparing && selectedShape ? (
            <Rect
              x={layout.left + selectedShape.x * layout.scale - 4}
              y={layout.top + selectedShape.y * layout.scale - 4}
              width={selectedShape.width * layout.scale + 8}
              height={selectedShape.height * layout.scale + 8}
              color="#08a88d"
              style="stroke"
              strokeWidth={1.5}
            >
              <DashPathEffect intervals={[5, 4]} />
            </Rect>
          ) : null}

          {!isComparing && selectedText ? (
            <Rect
              x={layout.left + selectedText.x * layout.scale - 4}
              y={layout.top + selectedText.y * layout.scale - 4}
              width={selectedText.width * layout.scale + 8}
              height={Math.max(24, selectedText.fontSize * 1.3) * layout.scale + 8}
              color="#08a88d"
              style="stroke"
              strokeWidth={1.5}
            >
              <DashPathEffect intervals={[5, 4]} />
            </Rect>
          ) : null}

          {/* Crop Guide Overlay */}
          {isCropping && cropRegion ? (
            <Group>
              <Rect
                x={layout.left + cropRegion.x * layout.scale}
                y={layout.top + cropRegion.y * layout.scale}
                width={cropRegion.width * layout.scale}
                height={cropRegion.height * layout.scale}
                color="#08a88d"
                style="stroke"
                strokeWidth={2}
              />
              {cropPath ? (
                <Path path={cropPath} color="#ffffff" style="stroke" strokeWidth={1.5}>
                  <DashPathEffect intervals={[5, 4]} />
                </Path>
              ) : null}
              {[
                {
                  cx: layout.left + cropRegion.x * layout.scale,
                  cy: layout.top + cropRegion.y * layout.scale,
                },
                {
                  cx: layout.left + (cropRegion.x + cropRegion.width) * layout.scale,
                  cy: layout.top + cropRegion.y * layout.scale,
                },
                {
                  cx: layout.left + cropRegion.x * layout.scale,
                  cy: layout.top + (cropRegion.y + cropRegion.height) * layout.scale,
                },
                {
                  cx: layout.left + (cropRegion.x + cropRegion.width) * layout.scale,
                  cy: layout.top + (cropRegion.y + cropRegion.height) * layout.scale,
                },
              ].map((pt, i) => (
                <Group key={i}>
                  <RoundedRect
                    x={pt.cx - 6}
                    y={pt.cy - 6}
                    width={12}
                    height={12}
                    r={3}
                    color="#ffffff"
                  />
                  <RoundedRect
                    x={pt.cx - 6}
                    y={pt.cy - 6}
                    width={12}
                    height={12}
                    r={3}
                    color="#08a88d"
                    style="stroke"
                    strokeWidth={2}
                  />
                </Group>
              ))}
            </Group>
          ) : null}
        </Canvas>
      </GestureDetector>

      {/* Compare Badge */}
      {isComparing ? (
        <View className="absolute left-4 top-4 rounded-full bg-slate-900/80 px-3 py-1">
          <Text className="text-xs font-bold text-white">Original</Text>
        </View>
      ) : null}

      {/* Zoom Controls */}
      <View className="absolute bottom-3 right-3 flex-row items-center gap-1 rounded-xl border border-slate-200 bg-white/90 px-1.5 py-1 dark:border-slate-700 dark:bg-slate-900/90">
        <Pressable
          onPress={() => setZoom(zoom === 'fit' ? 0.8 : Math.max(0.5, zoom - 0.2))}
          className="h-7 w-7 items-center justify-center rounded-lg"
        >
          <Minus size={14} color="#64748b" />
        </Pressable>
        <Pressable
          onPress={() => setZoom('fit')}
          className="h-7 items-center justify-center rounded-lg px-1.5"
        >
          <Maximize2 size={13} color="#08a88d" />
        </Pressable>
        <Pressable
          onPress={() => setZoom(zoom === 'fit' ? 1.25 : Math.min(3, zoom + 0.25))}
          className="h-7 w-7 items-center justify-center rounded-lg"
        >
          <Plus size={14} color="#64748b" />
        </Pressable>
      </View>
    </View>
  )
}
