'use client'

import { Eye, Maximize2, Minus, Plus } from 'lucide-react'
import { EmptyUploadStage } from './EmptyUploadStage'
import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react'
import {
  Canvas as FabricCanvas,
  FabricImage,
  Rect,
  Shadow,
  Textbox,
  type FabricObject,
} from 'fabric'
import {
  computeCenteredCropRegion,
  getCropShapeSvgPath,
  isRectangularCropShape,
} from '@/lib/cropShapes'
import { hasPendingAdjustments } from '@/lib/imageProcessing/adjustments'
import { applyMosaicWithMask, generateMosaicCanvas } from '@/lib/imageProcessing/mosaic'
import { loadHtmlImage } from '@/lib/imageProcessing/transforms'
import { createFabricShape } from '@/lib/shapes'
import { useEditorStore } from '@/store/editorStore'
import type { CropRegion, ShapeObject, TextObject } from '@/types/editor'

type TaggedObject = FabricObject & {
  data?: { kind: 'text' | 'shape' | 'crop'; id?: string }
}

type CanvasLayout = {
  scale: number
  displayWidth: number
  displayHeight: number
  left: number
  top: number
  canvasWidth: number
  canvasHeight: number
}

function computeLayout(
  imgWidth: number,
  imgHeight: number,
  viewportW: number,
  viewportH: number,
  zoom: number | 'fit',
): CanvasLayout {
  const padding = viewportW < 640 ? 16 : 64
  const availW = Math.max(120, viewportW - padding)
  const availH = Math.max(120, viewportH - padding)
  const fitScale = Math.min(availW / imgWidth, availH / imgHeight, 1)
  const scale = zoom === 'fit' ? fitScale : zoom
  const displayWidth = imgWidth * scale
  const displayHeight = imgHeight * scale
  const canvasWidth = Math.max(viewportW, Math.ceil(displayWidth + padding))
  const canvasHeight = Math.max(viewportH, Math.ceil(displayHeight + padding))
  const left = (canvasWidth - displayWidth) / 2
  const top = (canvasHeight - displayHeight) / 2
  return { scale, displayWidth, displayHeight, left, top, canvasWidth, canvasHeight }
}

type CanvasStageProps = {
  fabricRef: React.MutableRefObject<FabricCanvas | null>
  previewSrc: string | null
  loadingSampleSrc: string | null
  onUploadClick: () => void
  onDropFile: (file: File) => void
  onSelectSample: (src: string) => void
}

export function CanvasStage({
  fabricRef,
  previewSrc,
  loadingSampleSrc,
  onUploadClick,
  onDropFile,
  onSelectSample,
}: CanvasStageProps) {
  const image = useEditorStore((s) => s.image)
  const activeTab = useEditorStore((s) => s.activeTab)
  const texts = useEditorStore((s) => s.texts)
  const shapes = useEditorStore((s) => s.shapes)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const selectedId = useEditorStore((s) => s.selectedId)
  const isCropping = useEditorStore((s) => s.isCropping)
  const cropShape = useEditorStore((s) => s.cropShape)
  const cropAspect = useEditorStore((s) => s.cropAspect)
  const cropCornerRadius = useEditorStore((s) => s.cropCornerRadius)
  const cropRegion = useEditorStore((s) => s.cropRegion)
  const cropTargetSize = useEditorStore((s) => s.cropTargetSize)
  const cropResetTick = useEditorStore((s) => s.cropResetTick)
  const zoom = useEditorStore((s) => s.zoom)
  const isComparing = useEditorStore((s) => s.isComparing)

  const isMosaicMode = useEditorStore((s) => s.isMosaicMode)
  const mosaicPattern = useEditorStore((s) => s.mosaicPattern)
  const mosaicIntensity = useEditorStore((s) => s.mosaicIntensity)
  const mosaicBrushMode = useEditorStore((s) => s.mosaicBrushMode)
  const mosaicBrushSize = useEditorStore((s) => s.mosaicBrushSize)
  const mosaicApplyTick = useEditorStore((s) => s.mosaicApplyTick)
  const mosaicResetTick = useEditorStore((s) => s.mosaicResetTick)

  const setActiveTab = useEditorStore((s) => s.setActiveTab)
  const setSelectedId = useEditorStore((s) => s.setSelectedId)
  const setCropRegion = useEditorStore((s) => s.setCropRegion)
  const setZoom = useEditorStore((s) => s.setZoom)
  const setIsComparing = useEditorStore((s) => s.setIsComparing)
  const setIsMosaicMode = useEditorStore((s) => s.setIsMosaicMode)
  const setMosaicHasStrokes = useEditorStore((s) => s.setMosaicHasStrokes)
  const commitState = useEditorStore((s) => s.commitState)
  const updateText = useEditorStore((s) => s.updateText)
  const updateShape = useEditorStore((s) => s.updateShape)

  const [viewportSize, setViewportSize] = useState({ width: 900, height: 600 })
  const [isDraggingFile, setIsDraggingFile] = useState(false)
  const [overlaySize, setOverlaySize] = useState({ width: 900, height: 600 })
  const [imageBox, setImageBox] = useState({ left: 0, top: 0, width: 0, height: 0 })
  const [mosaicCursor, setMosaicCursor] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  })
  const [mosaicApplying, setMosaicApplying] = useState(false)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasElRef = useRef<HTMLCanvasElement | null>(null)
  const mosaicOverlayRef = useRef<HTMLCanvasElement | null>(null)
  const mosaicMaskCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const mosaicPatternCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const mosaicDrawingRef = useRef(false)
  const mosaicApplyingRef = useRef(false)
  const mosaicLastPtRef = useRef<{ x: number; y: number } | null>(null)
  const lastHandledApplyTickRef = useRef(mosaicApplyTick)
  const cropRectRef = useRef<Rect | null>(null)
  const applyingRef = useRef(false)
  const cachedFabricImgRef = useRef<{ src: string; instance: FabricImage } | null>(null)
  const layoutRef = useRef<CanvasLayout>({
    scale: 1,
    displayWidth: 0,
    displayHeight: 0,
    left: 0,
    top: 0,
    canvasWidth: 900,
    canvasHeight: 600,
  })

  // Direct refs for 60fps SVG crop mask updates without React re-renders
  const svgScrimPathRef = useRef<SVGPathElement | null>(null)
  const svgOutlinePathRef = useRef<SVGPathElement | null>(null)
  const svgGridGroupRef = useRef<SVGGElement | null>(null)

  const textsRef = useRef<TextObject[]>(texts)
  const shapesRef = useRef<ShapeObject[]>(shapes)
  const selectedIdRef = useRef<string | null>(selectedId)
  const cropAspectRef = useRef<number | null>(cropAspect)
  const cropShapeRef = useRef(cropShape)
  const cropCornerRadiusRef = useRef(cropCornerRadius)
  const imageRef = useRef(image)
  const lastCommittedCropRef = useRef<string>('')

  useEffect(() => {
    textsRef.current = texts
  }, [texts])

  useEffect(() => {
    shapesRef.current = shapes
  }, [shapes])

  useEffect(() => {
    selectedIdRef.current = selectedId
  }, [selectedId])

  useEffect(() => {
    cropAspectRef.current = cropAspect
  }, [cropAspect])

  useEffect(() => {
    cropShapeRef.current = cropShape
  }, [cropShape])

  useEffect(() => {
    cropCornerRadiusRef.current = cropCornerRadius
  }, [cropCornerRadius])

  useEffect(() => {
    imageRef.current = image
  }, [image])

  const updateSvgCropOverlay = useCallback(
    (rx: number, ry: number, rw: number, rh: number) => {
      const { left: imgLeft, top: imgTop, displayWidth, displayHeight } = layoutRef.current
      if (!displayWidth || !displayHeight) return

      const shape = cropShapeRef.current
      const radius = cropCornerRadiusRef.current
      const shapePath = getCropShapeSvgPath(shape, rx, ry, rw, rh, radius)
      const outerPath = `M ${imgLeft} ${imgTop} H ${imgLeft + displayWidth} V ${imgTop + displayHeight} H ${imgLeft} Z`

      if (svgScrimPathRef.current) {
        svgScrimPathRef.current.setAttribute('d', `${outerPath} ${shapePath}`)
      }
      if (svgOutlinePathRef.current) {
        svgOutlinePathRef.current.setAttribute('d', shapePath)
      }
      if (svgGridGroupRef.current) {
        const showGrid = isRectangularCropShape(shape)
        svgGridGroupRef.current.style.display = showGrid ? 'block' : 'none'
        if (showGrid) {
          const lines = svgGridGroupRef.current.querySelectorAll('line')
          if (lines.length === 4) {
            // Vertical 1/3 & 2/3
            lines[0].setAttribute('x1', String(rx + rw / 3))
            lines[0].setAttribute('y1', String(ry))
            lines[0].setAttribute('x2', String(rx + rw / 3))
            lines[0].setAttribute('y2', String(ry + rh))

            lines[1].setAttribute('x1', String(rx + (rw * 2) / 3))
            lines[1].setAttribute('y1', String(ry))
            lines[1].setAttribute('x2', String(rx + (rw * 2) / 3))
            lines[1].setAttribute('y2', String(ry + rh))

            // Horizontal 1/3 & 2/3
            lines[2].setAttribute('x1', String(rx))
            lines[2].setAttribute('y1', String(ry + rh / 3))
            lines[2].setAttribute('x2', String(rx + rw))
            lines[2].setAttribute('y2', String(ry + rh / 3))

            lines[3].setAttribute('x1', String(rx))
            lines[3].setAttribute('y1', String(ry + (rh * 2) / 3))
            lines[3].setAttribute('x2', String(rx + rw))
            lines[3].setAttribute('y2', String(ry + (rh * 2) / 3))
          }
        }
      }
    },
    [],
  )

  // Observe container viewport size
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const update = () => {
      setViewportSize({
        width: container.clientWidth || 900,
        height: container.clientHeight || 600,
      })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  // Initialize Fabric canvas
  useEffect(() => {
    const el = canvasElRef.current
    const container = containerRef.current
    if (!el) return

    const canvas = new FabricCanvas(el, {
      width: container?.clientWidth || 900,
      height: container?.clientHeight || 600,
      selection: true,
      preserveObjectStacking: true,
      enableRetinaScaling: true,
    })
    fabricRef.current = canvas

    const syncSelection = () => {
      if (applyingRef.current) return
      const active = canvas.getActiveObject() as TaggedObject | undefined
      if (!active?.data?.id) {
        setSelectedId(null)
        return
      }
      const { kind, id } = active.data
      setSelectedId(id)
      if (kind === 'text') setActiveTab('text')
      else if (kind === 'shape') setActiveTab('shapes')
    }

    const clampCropMoving = (target: FabricObject | undefined) => {
      const tagged = target as TaggedObject | undefined
      if (!tagged || tagged.data?.kind !== 'crop') return
      const { left: imgLeft, top: imgTop, displayWidth, displayHeight } = layoutRef.current
      if (!displayWidth || !displayHeight) return

      const w = tagged.getScaledWidth()
      const h = tagged.getScaledHeight()
      const maxLeft = imgLeft + Math.max(0, displayWidth - w)
      const maxTop = imgTop + Math.max(0, displayHeight - h)
      const clampedLeft = Math.min(Math.max(tagged.left ?? imgLeft, imgLeft), maxLeft)
      const clampedTop = Math.min(Math.max(tagged.top ?? imgTop, imgTop), maxTop)

      tagged.set({ left: clampedLeft, top: clampedTop })
      updateSvgCropOverlay(clampedLeft, clampedTop, w, h)
    }

    const clampCropScaling = (target: FabricObject | undefined) => {
      const tagged = target as TaggedObject | undefined
      if (!tagged || tagged.data?.kind !== 'crop') return
      const { left: imgLeft, top: imgTop, displayWidth, displayHeight } = layoutRef.current
      if (!displayWidth || !displayHeight) return

      const baseW = tagged.width || 100
      const baseH = tagged.height || 100
      let curW = Math.max(20, baseW * (tagged.scaleX ?? 1))
      let curH = Math.max(20, baseH * (tagged.scaleY ?? 1))

      const ratio = cropAspectRef.current
      if (ratio) {
        curH = curW / ratio
      }

      if (curW > displayWidth) {
        curW = displayWidth
        if (ratio) curH = curW / ratio
      }
      if (curH > displayHeight) {
        curH = displayHeight
        if (ratio) curW = curH * ratio
      }

      const nextScaleX = curW / baseW
      const nextScaleY = curH / baseH
      const left = Math.min(Math.max(tagged.left ?? imgLeft, imgLeft), imgLeft + displayWidth - curW)
      const top = Math.min(Math.max(tagged.top ?? imgTop, imgTop), imgTop + displayHeight - curH)

      tagged.set({ scaleX: nextScaleX, scaleY: nextScaleY, left, top })
      updateSvgCropOverlay(left, top, curW, curH)
    }

    const commitCropBoxToStore = (tagged: FabricObject) => {
      const { left: imgLeft, top: imgTop, displayWidth, displayHeight, scale } = layoutRef.current
      const img = imageRef.current
      if (!img || !displayWidth || !displayHeight) return
      const safeScale = scale || 1

      let curW = Math.max(20, (tagged.width ?? 100) * (tagged.scaleX ?? 1))
      let curH = Math.max(20, (tagged.height ?? 100) * (tagged.scaleY ?? 1))
      const ratio = cropAspectRef.current
      if (ratio) {
        curH = curW / ratio
        if (curH > displayHeight) {
          curH = displayHeight
          curW = curH * ratio
        }
        if (curW > displayWidth) {
          curW = displayWidth
          curH = curW / ratio
        }
      }

      const clampedW = Math.min(curW, displayWidth)
      const clampedH = Math.min(curH, displayHeight)
      const clampedLeft = Math.min(
        Math.max(tagged.left ?? imgLeft, imgLeft),
        imgLeft + displayWidth - clampedW,
      )
      const clampedTop = Math.min(
        Math.max(tagged.top ?? imgTop, imgTop),
        imgTop + displayHeight - clampedH,
      )

      tagged.set({
        left: clampedLeft,
        top: clampedTop,
        width: clampedW,
        height: clampedH,
        scaleX: 1,
        scaleY: 1,
      })
      updateSvgCropOverlay(clampedLeft, clampedTop, clampedW, clampedH)

      const nx = Math.max(0, Math.round((clampedLeft - imgLeft) / safeScale))
      const ny = Math.max(0, Math.round((clampedTop - imgTop) / safeScale))
      const nw = Math.max(1, Math.min(img.width - nx, Math.round(clampedW / safeScale)))
      const nh = Math.max(1, Math.min(img.height - ny, Math.round(clampedH / safeScale)))
      const nextRegion: CropRegion = { x: nx, y: ny, width: nw, height: nh }
      lastCommittedCropRef.current = JSON.stringify(nextRegion)
      setCropRegion(nextRegion)
    }

    const handleObjectModified = (target: FabricObject | undefined) => {
      if (applyingRef.current || !target) return
      const tagged = target as TaggedObject
      if (!tagged.data) return
      const { scale, left: imgLeft, top: imgTop } = layoutRef.current
      const safeScale = scale || 1

      if (tagged.data.kind === 'crop') {
        commitCropBoxToStore(tagged)
        return
      }

      const { kind, id } = tagged.data
      if (kind === 'text' && id && tagged instanceof Textbox) {
        const scaleX = tagged.scaleX ?? 1
        const scaleY = tagged.scaleY ?? 1
        const baseFontSize = Number(tagged.fontSize ?? 32)
        const scaledFontSize =
          Math.abs(scaleY - 1) > 0.01 ? Math.max(8, Math.round(baseFontSize * scaleY)) : baseFontSize
        const displayWidth = Math.max(40, (tagged.width ?? 160) * scaleX)
        tagged.set({ scaleX: 1, scaleY: 1, fontSize: scaledFontSize, width: displayWidth })
        const naturalFontSize = Math.max(8, Math.round(scaledFontSize / safeScale))

        updateText(
          id,
          {
            x: ((tagged.left ?? 0) - imgLeft) / safeScale,
            y: ((tagged.top ?? 0) - imgTop) / safeScale,
            width: displayWidth / safeScale,
            rotation: tagged.angle ?? 0,
            text: tagged.text ?? '',
            fontSize: naturalFontSize,
          },
          true,
        )
      } else if (kind === 'shape' && id) {
        updateShape(
          id,
          {
            x: ((tagged.left ?? 0) - imgLeft) / safeScale,
            y: ((tagged.top ?? 0) - imgTop) / safeScale,
            width: Math.max(10, tagged.getScaledWidth() / safeScale),
            height: Math.max(10, tagged.getScaledHeight() / safeScale),
            rotation: tagged.angle ?? 0,
          },
          true,
        )
      }
    }

    canvas.on('selection:created', syncSelection)
    canvas.on('selection:updated', syncSelection)
    canvas.on('selection:cleared', () => {
      if (!applyingRef.current) setSelectedId(null)
    })
    canvas.on('object:moving', (e) => clampCropMoving(e.target))
    canvas.on('object:scaling', (e) => clampCropScaling(e.target))
    canvas.on('object:modified', (e) => handleObjectModified(e.target))
    canvas.on('text:editing:exited', (e) => handleObjectModified(e.target))

    return () => {
      canvas.dispose()
      fabricRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Render scene (image, shapes, texts, crop box) without blinking
  useEffect(() => {
    const canvas = fabricRef.current
    if (!canvas) return
    let cancelled = false

    const renderScene = async () => {
      if (!image) {
        applyingRef.current = true
        canvas.clear()
        canvas.setDimensions({ width: viewportSize.width, height: viewportSize.height })
        setOverlaySize({ width: viewportSize.width, height: viewportSize.height })
        setImageBox({ left: 0, top: 0, width: 0, height: 0 })
        cropRectRef.current = null
        cachedFabricImgRef.current = null
        canvas.requestRenderAll()
        applyingRef.current = false
        return
      }

      const activeSrc = isComparing ? image.src : previewSrc ?? image.src
      let fabricImg: FabricImage

      if (cachedFabricImgRef.current?.src === activeSrc) {
        fabricImg = await cachedFabricImgRef.current.instance.clone()
      } else {
        const loaded = await FabricImage.fromURL(activeSrc)
        if (cancelled) return
        cachedFabricImgRef.current = { src: activeSrc, instance: loaded }
        fabricImg = await loaded.clone()
      }
      if (cancelled) return

      const layout = computeLayout(
        image.width,
        image.height,
        viewportSize.width,
        viewportSize.height,
        zoom,
      )
      layoutRef.current = layout
      setOverlaySize({ width: layout.canvasWidth, height: layout.canvasHeight })
      setImageBox({
        left: layout.left,
        top: layout.top,
        width: layout.displayWidth,
        height: layout.displayHeight,
      })

      applyingRef.current = true
      canvas.setDimensions({ width: layout.canvasWidth, height: layout.canvasHeight })
      canvas.clear()
      cropRectRef.current = null

      const srcImgW = fabricImg.width || image.width
      const srcImgH = fabricImg.height || image.height

      fabricImg.set({
        left: layout.left,
        top: layout.top,
        scaleX: layout.displayWidth / srcImgW,
        scaleY: layout.displayHeight / srcImgH,
        selectable: false,
        evented: false,
        hasControls: false,
        hasBorders: false,
        objectCaching: false,
        originX: 'left',
        originY: 'top',
      })
      canvas.add(fabricImg)

      shapes.forEach((sh) => {
        const shapeNode = createFabricShape(
          sh,
          layout.scale,
          layout.left,
          layout.top,
          !isCropping && !isMosaicMode,
        )
        canvas.add(shapeNode)
        if (!isCropping && !isMosaicMode && sh.id === selectedIdRef.current) {
          canvas.setActiveObject(shapeNode)
        }
      })

      texts.forEach((item) => {
        const textNode = new Textbox(item.text, {
          left: layout.left + item.x * layout.scale,
          top: layout.top + item.y * layout.scale,
          width: Math.max(60, item.width * layout.scale),
          angle: item.rotation,
          fontSize: Math.max(8, item.fontSize * layout.scale),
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
                blur: item.shadow.blur * layout.scale,
                offsetX: item.shadow.offsetX * layout.scale,
                offsetY: item.shadow.offsetY * layout.scale,
              })
            : undefined,
          originX: 'left',
          originY: 'top',
          editable: !isCropping && !isMosaicMode,
          selectable: !isCropping && !isMosaicMode,
          evented: !isCropping && !isMosaicMode,
          objectCaching: false,
          cornerStyle: 'circle',
          cornerSize: 9,
          cornerColor: '#ffffff',
          cornerStrokeColor: '#0d9488',
          borderColor: '#0d9488',
          borderScaleFactor: 1.5,
          transparentCorners: false,
          padding: 4,
        }) as TaggedObject
        textNode.data = { kind: 'text', id: item.id }
        canvas.add(textNode)

        if (!isCropping && !isMosaicMode && item.id === selectedIdRef.current) {
          canvas.setActiveObject(textNode)
        }
      })

      if (isCropping) {
        let cropLeft: number
        let cropTop: number
        let cropW: number
        let cropH: number

        if (cropRegion) {
          cropW = Math.min(layout.displayWidth, Math.max(20, cropRegion.width * layout.scale))
          cropH = Math.min(layout.displayHeight, Math.max(20, cropRegion.height * layout.scale))
          if (cropAspect) {
            cropH = cropW / cropAspect
            if (cropH > layout.displayHeight) {
              cropH = layout.displayHeight
              cropW = cropH * cropAspect
            }
            if (cropW > layout.displayWidth) {
              cropW = layout.displayWidth
              cropH = cropW / cropAspect
            }
          }
          cropLeft = Math.min(
            Math.max(layout.left + cropRegion.x * layout.scale, layout.left),
            layout.left + layout.displayWidth - cropW,
          )
          cropTop = Math.min(
            Math.max(layout.top + cropRegion.y * layout.scale, layout.top),
            layout.top + layout.displayHeight - cropH,
          )

          const syncedRegion: CropRegion = {
            x: Math.round((cropLeft - layout.left) / layout.scale),
            y: Math.round((cropTop - layout.top) / layout.scale),
            width: Math.max(1, Math.min(image.width, Math.round(cropW / layout.scale))),
            height: Math.max(1, Math.min(image.height, Math.round(cropH / layout.scale))),
          }
          const syncedKey = JSON.stringify(syncedRegion)
          if (syncedKey !== lastCommittedCropRef.current) {
            lastCommittedCropRef.current = syncedKey
            setCropRegion(syncedRegion)
          }
        } else {
          const initialRegion = computeCenteredCropRegion(
            image.width,
            image.height,
            cropAspect,
            cropTargetSize,
          )
          cropW = Math.min(layout.displayWidth, Math.max(20, initialRegion.width * layout.scale))
          cropH = Math.min(layout.displayHeight, Math.max(20, initialRegion.height * layout.scale))
          if (cropAspect) {
            cropH = cropW / cropAspect
            if (cropH > layout.displayHeight) {
              cropH = layout.displayHeight
              cropW = cropH * cropAspect
            }
            if (cropW > layout.displayWidth) {
              cropW = layout.displayWidth
              cropH = cropW / cropAspect
            }
          }
          cropLeft = layout.left + (layout.displayWidth - cropW) / 2
          cropTop = layout.top + (layout.displayHeight - cropH) / 2

          lastCommittedCropRef.current = JSON.stringify(initialRegion)
          setCropRegion(initialRegion)
        }

        const cropRect = new Rect({
          left: cropLeft,
          top: cropTop,
          width: cropW,
          height: cropH,
          fill: 'rgba(255, 255, 255, 0.001)',
          stroke: isRectangularCropShape(cropShape) ? 'transparent' : 'rgba(255,255,255,0.45)',
          strokeWidth: 1,
          strokeDashArray: [4, 4],
          cornerColor: '#ffffff',
          cornerStrokeColor: '#0d9488',
          cornerStyle: 'circle',
          cornerSize: 10,
          borderColor: 'rgba(13, 148, 136, 0.85)',
          transparentCorners: false,
          lockRotation: true,
          lockUniScaling: Boolean(cropAspect),
          hasRotatingPoint: false,
          originX: 'left',
          originY: 'top',
        }) as TaggedObject & Rect

        cropRect.setControlVisible('mtr', false)
        if (cropAspect) {
          cropRect.setControlVisible('ml', false)
          cropRect.setControlVisible('mr', false)
          cropRect.setControlVisible('mt', false)
          cropRect.setControlVisible('mb', false)
        }
        cropRect.data = { kind: 'crop' }
        cropRectRef.current = cropRect
        canvas.add(cropRect)
        canvas.setActiveObject(cropRect)
        updateSvgCropOverlay(cropLeft, cropTop, cropW, cropH)
      }

      canvas.requestRenderAll()
      applyingRef.current = false
    }

    void renderScene()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    image,
    previewSrc,
    isComparing,
    texts,
    shapes,
    viewportSize,
    zoom,
    isCropping,
    isMosaicMode,
    cropShape,
    cropAspect,
    cropCornerRadius,
    cropResetTick,
  ])

  const redrawMosaicOverlay = useCallback(() => {
    const overlay = mosaicOverlayRef.current
    const mask = mosaicMaskCanvasRef.current
    const patternCanvas = mosaicPatternCanvasRef.current
    if (!overlay) return
    if (mask && (overlay.width !== mask.width || overlay.height !== mask.height)) {
      overlay.width = mask.width
      overlay.height = mask.height
    }
    const ctx = overlay.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, overlay.width, overlay.height)
    if (!mask || !patternCanvas) return
    ctx.save()
    ctx.drawImage(patternCanvas, 0, 0, overlay.width, overlay.height)
    ctx.globalCompositeOperation = 'destination-in'
    ctx.drawImage(mask, 0, 0, overlay.width, overlay.height)
    ctx.restore()
  }, [])

  // Reset mosaic mask when exiting mosaic mode or resetting
  useEffect(() => {
    if (!isMosaicMode || !image) {
      mosaicMaskCanvasRef.current = null
      mosaicPatternCanvasRef.current = null
      mosaicDrawingRef.current = false
      mosaicApplyingRef.current = false
      mosaicLastPtRef.current = null
      setMosaicApplying(false)
      setMosaicCursor((prev) => (prev.visible ? { ...prev, visible: false } : prev))
      redrawMosaicOverlay()
      return
    }
    const maxSide = 1100
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height, 1))
    const w = Math.max(1, Math.round(image.width * scale))
    const h = Math.max(1, Math.round(image.height * scale))
    if (
      !mosaicMaskCanvasRef.current ||
      mosaicMaskCanvasRef.current.width !== w ||
      mosaicMaskCanvasRef.current.height !== h
    ) {
      const mask = document.createElement('canvas')
      mask.width = w
      mask.height = h
      mosaicMaskCanvasRef.current = mask
    } else {
      const mCtx = mosaicMaskCanvasRef.current.getContext('2d')
      mCtx?.clearRect(0, 0, w, h)
    }
    if (mosaicOverlayRef.current) {
      mosaicOverlayRef.current.width = w
      mosaicOverlayRef.current.height = h
    }
    redrawMosaicOverlay()
  }, [isMosaicMode, mosaicResetTick, image, redrawMosaicOverlay])

  // Regenerate mosaic preview pattern canvas when pattern, intensity, or image changes
  useEffect(() => {
    if (!isMosaicMode || !image) return
    let cancelled = false
    const activeSrc = previewSrc ?? image.src
    void loadHtmlImage(activeSrc).then((imgEl) => {
      if (cancelled) return
      const maxSide = 1100
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height, 1))
      const w = Math.max(1, Math.round(image.width * scale))
      const h = Math.max(1, Math.round(image.height * scale))
      mosaicPatternCanvasRef.current = generateMosaicCanvas(
        imgEl,
        w,
        h,
        mosaicPattern,
        mosaicIntensity,
      )
      redrawMosaicOverlay()
    })
    return () => {
      cancelled = true
    }
  }, [isMosaicMode, image, previewSrc, mosaicPattern, mosaicIntensity, redrawMosaicOverlay])

  // Apply mosaic mask to full-resolution image when Apply button is triggered
  useEffect(() => {
    if (mosaicApplyTick === lastHandledApplyTickRef.current) return
    lastHandledApplyTickRef.current = mosaicApplyTick

    const state = useEditorStore.getState()
    const curImage = state.image
    const mask = mosaicMaskCanvasRef.current
    if (!state.isMosaicMode || !curImage || !mask || mosaicApplyingRef.current) return

    mosaicApplyingRef.current = true
    setMosaicApplying(true)
    void applyMosaicWithMask(
      curImage.src,
      curImage.width,
      curImage.height,
      mask,
      state.mosaicPattern,
      state.mosaicIntensity,
    )
      .then((nextImage) => {
        commitState({ image: nextImage })
        setIsMosaicMode(false)
      })
      .finally(() => {
        mosaicApplyingRef.current = false
        setMosaicApplying(false)
      })
  }, [mosaicApplyTick, commitState, setIsMosaicMode])

  const paintMosaicStroke = (
    fromPt: { x: number; y: number },
    toPt: { x: number; y: number },
    displayWidth: number,
  ) => {
    const mask = mosaicMaskCanvasRef.current
    if (!mask) return
    const ctx = mask.getContext('2d')
    if (!ctx) return

    const diameter = Math.max(2, mosaicBrushSize * (mask.width / Math.max(1, displayWidth)))
    ctx.save()
    ctx.globalCompositeOperation = mosaicBrushMode === 'add' ? 'source-over' : 'destination-out'
    ctx.strokeStyle = '#ffffff'
    ctx.fillStyle = '#ffffff'
    ctx.lineWidth = diameter
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(fromPt.x, fromPt.y)
    ctx.lineTo(toPt.x, toPt.y)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(toPt.x, toPt.y, diameter / 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    redrawMosaicOverlay()
  }

  const getMosaicMaskPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const overlay = mosaicOverlayRef.current
    const mask = mosaicMaskCanvasRef.current
    if (!overlay || !mask) return null
    const rect = overlay.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * mask.width
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * mask.height
    return {
      x,
      y,
      localX: e.clientX - rect.left,
      localY: e.clientY - rect.top,
      rectWidth: rect.width,
    }
  }

  const handleMosaicPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isMosaicMode || mosaicApplying) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const pt = getMosaicMaskPoint(e)
    if (!pt) return
    mosaicDrawingRef.current = true
    mosaicLastPtRef.current = { x: pt.x, y: pt.y }
    paintMosaicStroke({ x: pt.x, y: pt.y }, { x: pt.x, y: pt.y }, pt.rectWidth)
    if (mosaicBrushMode === 'add') {
      setMosaicHasStrokes(true)
    }
  }

  const handleMosaicPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isMosaicMode) return
    const pt = getMosaicMaskPoint(e)
    if (!pt) return
    setMosaicCursor({ x: pt.localX, y: pt.localY, visible: true })
    if (!mosaicDrawingRef.current) return
    const prev = mosaicLastPtRef.current ?? { x: pt.x, y: pt.y }
    paintMosaicStroke(prev, { x: pt.x, y: pt.y }, pt.rectWidth)
    mosaicLastPtRef.current = { x: pt.x, y: pt.y }
    if (mosaicBrushMode === 'add') {
      setMosaicHasStrokes(true)
    }
  }

  const handleMosaicPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!mosaicDrawingRef.current) return
    mosaicDrawingRef.current = false
    mosaicLastPtRef.current = null
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    if (mosaicBrushMode === 'erase' && mosaicMaskCanvasRef.current) {
      const mask = mosaicMaskCanvasRef.current
      const ctx = mask.getContext('2d', { willReadFrequently: true })
      if (ctx) {
        const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data
        let hasAny = false
        for (let i = 3; i < pixels.length; i += 16) {
          if (pixels[i] > 0) {
            hasAny = true
            break
          }
        }
        setMosaicHasStrokes(hasAny)
      }
    }
  }

  // Sync external cropRegion changes (from numeric W/H inputs in CropPanel)
  useEffect(() => {
    if (!isCropping || !cropRegion || !cropRectRef.current || !fabricRef.current) return
    const key = JSON.stringify(cropRegion)
    if (key === lastCommittedCropRef.current) return
    lastCommittedCropRef.current = key

    const layout = layoutRef.current
    const cropW = Math.min(layout.displayWidth, Math.max(20, cropRegion.width * layout.scale))
    const cropH = Math.min(layout.displayHeight, Math.max(20, cropRegion.height * layout.scale))
    const cropLeft = Math.min(
      Math.max(layout.left + cropRegion.x * layout.scale, layout.left),
      layout.left + layout.displayWidth - cropW,
    )
    const cropTop = Math.min(
      Math.max(layout.top + cropRegion.y * layout.scale, layout.top),
      layout.top + layout.displayHeight - cropH,
    )

    applyingRef.current = true
    cropRectRef.current.set({
      left: cropLeft,
      top: cropTop,
      width: cropW,
      height: cropH,
      scaleX: 1,
      scaleY: 1,
    })
    updateSvgCropOverlay(cropLeft, cropTop, cropW, cropH)
    fabricRef.current.requestRenderAll()
    applyingRef.current = false
  }, [cropRegion, isCropping, updateSvgCropOverlay])

  // Sync programmatic selection changes
  useEffect(() => {
    const canvas = fabricRef.current
    if (!canvas || applyingRef.current || isCropping || isMosaicMode) return
    const current = canvas.getActiveObject() as TaggedObject | undefined
    if (current?.data?.id === selectedId) return

    applyingRef.current = true
    if (!selectedId) {
      canvas.discardActiveObject()
    } else {
      const target = canvas
        .getObjects()
        .find((obj) => (obj as TaggedObject).data?.id === selectedId)
      if (target) canvas.setActiveObject(target)
    }
    canvas.requestRenderAll()
    applyingRef.current = false
  }, [selectedId, isCropping, isMosaicMode])

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDraggingFile(false)
    const file = e.dataTransfer.files?.[0]
    if (file) onDropFile(file)
  }

  const hasChanges = hasPendingAdjustments(adjustments, filter, frame)
  const displayZoomPct =
    zoom === 'fit'
      ? Math.round(layoutRef.current.scale * 100)
      : Math.round(zoom * 100)

  const stepZoom = (delta: number) => {
    const current = zoom === 'fit' ? layoutRef.current.scale : zoom
    const next = Math.min(3, Math.max(0.15, Number((current + delta).toFixed(2))))
    setZoom(next)
  }

  return (
    <div
      ref={containerRef}
      onDragOver={(e) => {
        e.preventDefault()
        setIsDraggingFile(true)
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={handleDrop}
      className="relative min-h-0 min-w-0 flex-1 overflow-auto bg-slate-100 dark:bg-[#0b0d12]"
    >
      <div
        className={image ? 'relative mx-auto' : 'hidden'}
        style={{ width: overlaySize.width, height: overlaySize.height }}
      >
        {image && imageBox.width > 0 && (
          <div
            aria-hidden="true"
            style={{
              left: imageBox.left,
              top: imageBox.top,
              width: imageBox.width,
              height: imageBox.height,
              backgroundImage:
                'linear-gradient(45deg, rgba(148,163,184,0.22) 25%, transparent 25%), linear-gradient(-45deg, rgba(148,163,184,0.22) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(148,163,184,0.22) 75%), linear-gradient(-45deg, transparent 75%, rgba(148,163,184,0.22) 75%)',
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0',
            }}
            className="pointer-events-none absolute bg-white dark:bg-slate-900"
          />
        )}
        <div className="relative">
          <canvas ref={canvasElRef} className="block" />
        </div>

        {image && isCropping && (
          <svg
            width={overlaySize.width}
            height={overlaySize.height}
            className="pointer-events-none absolute inset-0"
          >
            <path
              ref={svgScrimPathRef}
              fill="rgba(0, 0, 0, 0.58)"
              fillRule="evenodd"
            />
            <g ref={svgGridGroupRef} stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1">
              <line />
              <line />
              <line />
              <line />
            </g>
            <path
              ref={svgOutlinePathRef}
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
            />
          </svg>
        )}

        {image && isMosaicMode && imageBox.width > 0 && (
          <div
            style={{
              left: imageBox.left,
              top: imageBox.top,
              width: imageBox.width,
              height: imageBox.height,
            }}
            className="absolute z-20 overflow-hidden"
          >
            <canvas
              ref={mosaicOverlayRef}
              onPointerDown={handleMosaicPointerDown}
              onPointerMove={handleMosaicPointerMove}
              onPointerUp={handleMosaicPointerUp}
              onPointerCancel={handleMosaicPointerUp}
              onPointerLeave={() => {
                setMosaicCursor((prev) => (prev.visible ? { ...prev, visible: false } : prev))
              }}
              style={{ width: imageBox.width, height: imageBox.height }}
              className="block touch-none cursor-none"
            />
            {mosaicCursor.visible && (
              <div
                style={{
                  left: mosaicCursor.x,
                  top: mosaicCursor.y,
                  width: mosaicBrushSize,
                  height: mosaicBrushSize,
                }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-sm ${
                  mosaicBrushMode === 'add'
                    ? 'border-white ring-1 ring-teal-600'
                    : 'border-rose-400 ring-1 ring-slate-900/60'
                }`}
              />
            )}
          </div>
        )}
      </div>

      {image && isMosaicMode && (
        <div className="pointer-events-none sticky bottom-12 left-0 right-0 z-10 flex justify-center px-3 sm:bottom-14 sm:px-4">
          <div className="rounded-full border border-teal-200 bg-white/95 px-3 py-1 text-center text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-md dark:border-teal-500/40 dark:bg-slate-900/95 dark:text-slate-200">
            {mosaicApplying
              ? 'Applying mosaic...'
              : mosaicBrushMode === 'add'
                ? 'Drag on the image to paint mosaic, then click Apply'
                : 'Drag on the image to erase mosaic'}
          </div>
        </div>
      )}

      {/* Bottom Floating Workspace Controls: Image Specs, Compare, Zoom */}
      {image && (
        <div className="pointer-events-none sticky bottom-2 left-0 right-0 z-10 flex items-center justify-center px-2 sm:bottom-3 sm:justify-between sm:px-4">
          <div className="pointer-events-auto hidden items-center gap-2 rounded-lg border border-slate-200/90 bg-white/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300 sm:flex">
            <span className="tabular-nums">
              {image.width} × {image.height} px
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-slate-200/90 bg-white/95 px-1.5 py-0.5 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 sm:ml-auto sm:gap-1.5 sm:rounded-lg sm:p-1">
            {hasChanges && (
              <>
                <button
                  type="button"
                  onMouseDown={() => setIsComparing(true)}
                  onMouseUp={() => setIsComparing(false)}
                  onMouseLeave={() => setIsComparing(false)}
                  onTouchStart={() => setIsComparing(true)}
                  onTouchEnd={() => setIsComparing(false)}
                  title="Hold to compare original"
                  className={`flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-[11px] font-semibold transition sm:h-7 sm:gap-1.5 sm:rounded-md ${
                    isComparing
                      ? 'bg-teal-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Original</span>
                </button>
                <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-700 sm:h-4" />
              </>
            )}

            <button
              type="button"
              onClick={() => stepZoom(-0.15)}
              title="Zoom out"
              aria-label="Zoom out"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 sm:h-7 sm:w-7 sm:rounded-md"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom('fit')}
              title="Fit to screen"
              className="flex h-6 min-w-[38px] cursor-pointer items-center justify-center rounded-full px-1 text-[11px] font-semibold tabular-nums text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 sm:h-7 sm:min-w-[46px] sm:rounded-md sm:px-1.5"
            >
              {zoom === 'fit' ? `Fit` : `${displayZoomPct}%`}
            </button>
            <button
              type="button"
              onClick={() => stepZoom(0.15)}
              title="Zoom in"
              aria-label="Zoom in"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 sm:h-7 sm:w-7 sm:rounded-md"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(zoom === 'fit' ? 1 : 'fit')}
              title={zoom === 'fit' ? 'View 100%' : 'Fit to screen'}
              aria-label="Toggle fit zoom"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 sm:h-7 sm:w-7 sm:rounded-md"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Empty State Upload Dropzone */}
      {!image && (
        <EmptyUploadStage
          activeTab={activeTab}
          isDraggingFile={isDraggingFile}
          loadingSampleSrc={loadingSampleSrc}
          onUploadClick={onUploadClick}
          onSelectSample={onSelectSample}
        />
      )}
    </div>
  )
}
