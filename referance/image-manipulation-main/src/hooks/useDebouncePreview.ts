import { useEffect, useRef, useState } from 'react'
import { hasPendingAdjustments, renderProcessedCanvasAsync } from '@/lib/imageProcessing/adjustments'
import { createWorkingBitmap } from '@/lib/imageProcessing/transforms'
import {
  DEFAULT_FRAME,
  type FilterSettings,
  type FrameSettings,
  type ImageAdjustments,
  type ImageState,
} from '@/types/editor'

export function useDebouncePreview(
  image: ImageState | null,
  adjustments: ImageAdjustments,
  filter: FilterSettings,
  frame: FrameSettings = DEFAULT_FRAME,
): string | null {
  const [previewSrc, setPreviewSrc] = useState<string | null>(null)
  const workingRef = useRef<{
    src: string
    canvas: HTMLCanvasElement
    width: number
    height: number
  } | null>(null)

  useEffect(() => {
    if (!image) {
      workingRef.current = null
      setPreviewSrc(null)
      return
    }
    let cancelled = false
    void createWorkingBitmap(image.src, 1100).then((bmp) => {
      if (!cancelled) {
        workingRef.current = { src: image.src, ...bmp }
      }
    })
    return () => {
      cancelled = true
    }
  }, [image])

  useEffect(() => {
    if (!image || !hasPendingAdjustments(adjustments, filter, frame)) {
      setPreviewSrc(null)
      return
    }

    let cancelled = false
    const timer = window.setTimeout(async () => {
      let working = workingRef.current
      if (!working || working.src !== image.src) {
        const bmp = await createWorkingBitmap(image.src, 1100)
        if (cancelled) return
        working = { src: image.src, ...bmp }
        workingRef.current = working
      }

      const processed = await renderProcessedCanvasAsync(
        working.canvas,
        working.width,
        working.height,
        adjustments,
        filter,
        working.width / Math.max(1, image.width),
        frame,
      )
      if (cancelled) return
      const dataUrl = processed.toDataURL('image/png')
      if (!cancelled) {
        setPreviewSrc(dataUrl)
      }
    }, 32)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [image, adjustments, filter, frame])

  return previewSrc
}
