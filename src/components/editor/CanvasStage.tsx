import {
  Canvas,
  DashPathEffect,
  Group,
  Line,
  Picture,
  Rect,
  RoundedRect,
  Path,
  Skia,
  useCanvasRef,
  useImage,
  vec,
} from '@shopify/react-native-skia'
import { Maximize2, Minus, Plus } from 'lucide-react-native'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, Text, View, type LayoutChangeEvent } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { runOnJS } from 'react-native-reanimated'
import type { SAMPLE_IMAGE_LIST } from '@/lib/assets'
import {
  getCropShapeSvgPath,
  isAspectLockedCropShape,
  isRectangularCropShape,
} from '@/lib/cropShapes'
import { buildCompositionPicture } from '@/lib/imageProcessing/exportSkia'
import { bakeMosaicToFile } from '@/lib/imageProcessing/skiaEffects'
import { useEditorStore } from '@/store/editorStore'
import { EmptyUploadStage } from './EmptyUploadStage'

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
  const textGraphics = useEditorStore((s) => s.textGraphics)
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
  const mosaicStrokes = useEditorStore((s) => s.mosaicStrokes)
  const mosaicApplyTick = useEditorStore((s) => s.mosaicApplyTick)

  const setSelectedId = useEditorStore((s) => s.setSelectedId)
  const setZoom = useEditorStore((s) => s.setZoom)
  const setCropRegion = useEditorStore((s) => s.setCropRegion)
  const setIsMosaicMode = useEditorStore((s) => s.setIsMosaicMode)
  const addMosaicStroke = useEditorStore((s) => s.addMosaicStroke)
  const appendMosaicPoint = useEditorStore((s) => s.appendMosaicPoint)
  const clearMosaicStrokes = useEditorStore((s) => s.clearMosaicStrokes)
  const commitState = useEditorStore((s) => s.commitState)
  const updateText = useEditorStore((s) => s.updateText)
  const updateTextGraphic = useEditorStore((s) => s.updateTextGraphic)
  const updateShape = useEditorStore((s) => s.updateShape)

  const [stageSize, setStageSize] = useState({ width: 320, height: 320 })
  const [cropDragMode, setCropDragMode] = useState<'move' | 'nw' | 'ne' | 'sw' | 'se' | null>(null)
  const [gestureBase, setGestureBase] = useState<{
    width: number
    height: number
    fontSize: number
    rotation: number
    zoom: number
  } | null>(null)
  const lastMosaicApplyRef = useRef(mosaicApplyTick)
  const skiaImage = useImage(image?.src ?? null)

  // Bake mosaic strokes into the active image when user taps Done
  useEffect(() => {
    if (mosaicApplyTick === lastMosaicApplyRef.current) return
    lastMosaicApplyRef.current = mosaicApplyTick
    if (!image) return

    let cancelled = false
    const run = async () => {
      if (mosaicStrokes.length > 0) {
        const baked = await bakeMosaicToFile(image, mosaicStrokes, mosaicPattern, mosaicIntensity)
        if (!cancelled && baked) {
          commitState({ image: baked })
        }
      }
      if (!cancelled) {
        clearMosaicStrokes()
        setIsMosaicMode(false)
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [
    mosaicApplyTick,
    image,
    mosaicStrokes,
    mosaicPattern,
    mosaicIntensity,
    commitState,
    clearMosaicStrokes,
    setIsMosaicMode,
  ])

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
    const pad = 20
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

  const compositionPicture = useMemo(() => {
    if (!image || !skiaImage) return null
    return buildCompositionPicture({
      skImage: skiaImage,
      width: image.width,
      height: image.height,
      adjustments,
      filter,
      frame,
      shapes,
      texts,
      textGraphics,
      mosaicStrokes,
      mosaicPattern,
      mosaicIntensity,
      isComparing,
    })
  }, [
    image,
    skiaImage,
    adjustments,
    filter,
    frame,
    shapes,
    texts,
    textGraphics,
    mosaicStrokes,
    mosaicPattern,
    mosaicIntensity,
    isComparing,
  ])

  const handleTapAt = (tapX: number, tapY: number) => {
    if (!image || layout.scale <= 0 || isMosaicMode || isCropping) return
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

    for (let i = textGraphics.length - 1; i >= 0; i--) {
      const g = textGraphics[i]
      if (imgX >= g.x && imgX <= g.x + g.width && imgY >= g.y && imgY <= g.y + g.height) {
        setSelectedId(g.id)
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
      addMosaicStroke({
        points: [{ x: imgX, y: imgY }],
        size: mosaicBrushSize / layout.scale,
        mode: mosaicBrushMode,
      })
      return
    }

    if (isCropping && cropRegion && layout.scale > 0) {
      const left = layout.left + cropRegion.x * layout.scale
      const top = layout.top + cropRegion.y * layout.scale
      const right = left + cropRegion.width * layout.scale
      const bottom = top + cropRegion.height * layout.scale
      const hitR = 28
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
      appendMosaicPoint({ x: imgX, y: imgY })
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

      const effectiveAspect = isAspectLockedCropShape(cropShape) ? 1 : cropAspect
      if (effectiveAspect && effectiveAspect > 0) {
        rh = Math.max(minSize, Math.min(image.height - ry, rw / effectiveAspect))
        rw = Math.max(minSize, Math.min(image.width - rx, rh * effectiveAspect))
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
      const gfx = textGraphics.find((g) => g.id === selectedId)
      if (gfx) {
        updateTextGraphic(gfx.id, { x: gfx.x + imgDx, y: gfx.y + imgDy }, false)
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
    const gfx = textGraphics.find((g) => g.id === selectedId)
    if (gfx) {
      setGestureBase({
        width: gfx.width,
        height: gfx.height,
        fontSize: 0,
        rotation: gfx.rotation,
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
      const gfx = textGraphics.find((g) => g.id === selectedId)
      if (gfx) {
        updateTextGraphic(
          gfx.id,
          {
            width: Math.max(24, Math.round(gestureBase.width * scale)),
            height: Math.max(24, Math.round(gestureBase.height * scale)),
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
    const gfx = textGraphics.find((g) => g.id === selectedId)
    if (gfx) {
      updateTextGraphic(gfx.id, { rotation: deg }, false)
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

  const selectedShape = shapes.find((s) => s.id === selectedId)
  const selectedText = texts.find((t) => t.id === selectedId)
  const selectedGraphic = textGraphics.find((g) => g.id === selectedId)

  const cropDispX = cropRegion ? layout.left + cropRegion.x * layout.scale : 0
  const cropDispY = cropRegion ? layout.top + cropRegion.y * layout.scale : 0
  const cropDispW = cropRegion ? cropRegion.width * layout.scale : 0
  const cropDispH = cropRegion ? cropRegion.height * layout.scale : 0

  const cropPath =
    isCropping && cropRegion && !isRectangularCropShape(cropShape)
      ? Skia.Path.MakeFromSVGString(
          getCropShapeSvgPath(
            cropShape,
            cropDispX,
            cropDispY,
            cropDispW,
            cropDispH,
            cropCornerRadius * layout.scale,
          ),
        )
      : null

  return (
    <View onLayout={onLayout} className="relative flex-1 bg-slate-100 dark:bg-[#0b0d12]">
      <GestureDetector gesture={composedGesture}>
        <Canvas ref={canvasRef} style={{ flex: 1 }}>
          {compositionPicture ? (
            <Group
              transform={[
                { translateX: layout.left },
                { translateY: layout.top },
                { scale: layout.scale },
              ]}
            >
              <Picture picture={compositionPicture} />
            </Group>
          ) : null}

          {/* Selection Outline */}
          {!isComparing && selectedShape ? (
            <Group
              origin={vec(
                layout.left + (selectedShape.x + selectedShape.width / 2) * layout.scale,
                layout.top + (selectedShape.y + selectedShape.height / 2) * layout.scale,
              )}
              transform={[{ rotate: (selectedShape.rotation * Math.PI) / 180 }]}
            >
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
            </Group>
          ) : null}

          {!isComparing && selectedText ? (
            <Group
              origin={vec(
                layout.left + (selectedText.x + selectedText.width / 2) * layout.scale,
                layout.top + (selectedText.y + selectedText.fontSize * 0.6) * layout.scale,
              )}
              transform={[{ rotate: (selectedText.rotation * Math.PI) / 180 }]}
            >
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
            </Group>
          ) : null}

          {!isComparing && selectedGraphic ? (
            <Group
              origin={vec(
                layout.left + (selectedGraphic.x + selectedGraphic.width / 2) * layout.scale,
                layout.top + (selectedGraphic.y + selectedGraphic.height / 2) * layout.scale,
              )}
              transform={[{ rotate: (selectedGraphic.rotation * Math.PI) / 180 }]}
            >
              <Rect
                x={layout.left + selectedGraphic.x * layout.scale - 4}
                y={layout.top + selectedGraphic.y * layout.scale - 4}
                width={selectedGraphic.width * layout.scale + 8}
                height={selectedGraphic.height * layout.scale + 8}
                color="#08a88d"
                style="stroke"
                strokeWidth={1.5}
              >
                <DashPathEffect intervals={[5, 4]} />
              </Rect>
            </Group>
          ) : null}

          {/* Crop Guide Overlay with dimmed outside mask & rule-of-thirds grid */}
          {isCropping && cropRegion ? (
            <Group>
              {/* Dimmed outside mask */}
              <Rect
                x={layout.left}
                y={layout.top}
                width={layout.displayW}
                height={Math.max(0, cropDispY - layout.top)}
                color="rgba(0,0,0,0.52)"
              />
              <Rect
                x={layout.left}
                y={cropDispY + cropDispH}
                width={layout.displayW}
                height={Math.max(0, layout.top + layout.displayH - (cropDispY + cropDispH))}
                color="rgba(0,0,0,0.52)"
              />
              <Rect
                x={layout.left}
                y={cropDispY}
                width={Math.max(0, cropDispX - layout.left)}
                height={cropDispH}
                color="rgba(0,0,0,0.52)"
              />
              <Rect
                x={cropDispX + cropDispW}
                y={cropDispY}
                width={Math.max(0, layout.left + layout.displayW - (cropDispX + cropDispW))}
                height={cropDispH}
                color="rgba(0,0,0,0.52)"
              />

              {/* Rule of thirds grid */}
              {[1 / 3, 2 / 3].map((f, idx) => (
                <Group key={`grid-${idx}`}>
                  <Line
                    p1={vec(cropDispX + cropDispW * f, cropDispY)}
                    p2={vec(cropDispX + cropDispW * f, cropDispY + cropDispH)}
                    color="rgba(255,255,255,0.45)"
                    strokeWidth={1}
                  />
                  <Line
                    p1={vec(cropDispX, cropDispY + cropDispH * f)}
                    p2={vec(cropDispX + cropDispW, cropDispY + cropDispH * f)}
                    color="rgba(255,255,255,0.45)"
                    strokeWidth={1}
                  />
                </Group>
              ))}

              <Rect
                x={cropDispX}
                y={cropDispY}
                width={cropDispW}
                height={cropDispH}
                color="#08a88d"
                style="stroke"
                strokeWidth={2}
              />
              {cropPath ? (
                <Path path={cropPath} color="#ffffff" style="stroke" strokeWidth={1.75}>
                  <DashPathEffect intervals={[5, 4]} />
                </Path>
              ) : null}
              {[
                { cx: cropDispX, cy: cropDispY },
                { cx: cropDispX + cropDispW, cy: cropDispY },
                { cx: cropDispX, cy: cropDispY + cropDispH },
                { cx: cropDispX + cropDispW, cy: cropDispY + cropDispH },
              ].map((pt, i) => (
                <Group key={i}>
                  <RoundedRect
                    x={pt.cx - 7}
                    y={pt.cy - 7}
                    width={14}
                    height={14}
                    r={3.5}
                    color="#ffffff"
                  />
                  <RoundedRect
                    x={pt.cx - 7}
                    y={pt.cy - 7}
                    width={14}
                    height={14}
                    r={3.5}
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

      {/* Compare / Mosaic Badges */}
      {isComparing ? (
        <View className="absolute left-4 top-4 rounded-full bg-slate-900/80 px-3 py-1">
          <Text className="text-xs font-bold text-white">Original</Text>
        </View>
      ) : null}

      {isMosaicMode ? (
        <View className="absolute left-4 top-4 rounded-full bg-brand-600/90 px-3 py-1">
          <Text className="text-[11px] font-bold text-white">
            Drag to {mosaicBrushMode === 'erase' ? 'Erase' : 'Paint'} Mosaic ({mosaicPattern})
          </Text>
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
