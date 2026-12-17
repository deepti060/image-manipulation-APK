'use client'

import type { Canvas as FabricCanvas } from 'fabric'
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import { CanvasStage } from '@/components/editor/CanvasStage'
import { EditorHeader } from '@/components/editor/EditorHeader'
import { EditorSidebar } from '@/components/editor/EditorSidebar'
import { useDebouncePreview } from '@/hooks/useDebouncePreview'
import { useEditorShortcuts } from '@/hooks/useEditorShortcuts'
import { cropImageByShape } from '@/lib/imageProcessing/crop'
import { exportComposition, loadHtmlImage } from '@/lib/imageProcessing/transforms'
import { useEditorStore } from '@/store/editorStore'
import type { EditorTab, ExportFormat } from '@/types/editor'

export function ImageEditor() {
  const image = useEditorStore((s) => s.image)
  const texts = useEditorStore((s) => s.texts)
  const shapes = useEditorStore((s) => s.shapes)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const cropShape = useEditorStore((s) => s.cropShape)
  const cropCornerRadius = useEditorStore((s) => s.cropCornerRadius)
  const cropRegion = useEditorStore((s) => s.cropRegion)
  const cropTargetSize = useEditorStore((s) => s.cropTargetSize)
  const loadImage = useEditorStore((s) => s.loadImage)
  const setIsCropping = useEditorStore((s) => s.setIsCropping)
  const setActiveTab = useEditorStore((s) => s.setActiveTab)
  const commitState = useEditorStore((s) => s.commitState)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const tab = params.get('tab') as EditorTab | null
    if (
      tab === 'crop' ||
      tab === 'adjust' ||
      tab === 'filters' ||
      tab === 'frames' ||
      tab === 'text' ||
      tab === 'shapes'
    ) {
      setActiveTab(tab)
    }
  }, [setActiveTab])

  const [exportFormat, setExportFormat] = useState<ExportFormat>('png')
  const [isExporting, setIsExporting] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loadingSampleSrc, setLoadingSampleSrc] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const fabricRef = useRef<FabricCanvas | null>(null)

  const previewSrc = useDebouncePreview(image, adjustments, filter, frame)

  const handleApplyCropFromShortcut = useCallback(async () => {
    if (!image || !cropRegion) return
    const cropped = await cropImageByShape(
      image.src,
      image.width,
      image.height,
      cropRegion,
      cropShape,
      cropCornerRadius,
      cropTargetSize,
    )
    const scaleX = cropped.width / Math.max(1, cropRegion.width)
    const scaleY = cropped.height / Math.max(1, cropRegion.height)
    setIsCropping(false)
    commitState({
      image: cropped,
      texts: texts.map((t) => ({
        ...t,
        x: (t.x - cropRegion.x) * scaleX,
        y: (t.y - cropRegion.y) * scaleY,
        width: t.width * scaleX,
        fontSize: Math.max(8, Math.round(t.fontSize * scaleY)),
      })),
      shapes: shapes.map((sh) => ({
        ...sh,
        x: (sh.x - cropRegion.x) * scaleX,
        y: (sh.y - cropRegion.y) * scaleY,
        width: Math.max(10, sh.width * scaleX),
        height: Math.max(10, sh.height * scaleY),
      })),
    })
  }, [
    image,
    cropRegion,
    cropShape,
    cropCornerRadius,
    cropTargetSize,
    texts,
    shapes,
    setIsCropping,
    commitState,
  ])

  useEditorShortcuts(fabricRef, handleApplyCropFromShortcut)

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) return
      const reader = new FileReader()
      reader.onload = async () => {
        const src = typeof reader.result === 'string' ? reader.result : ''
        if (!src) return
        const img = await loadHtmlImage(src)
        loadImage({ src, width: img.naturalWidth, height: img.naturalHeight }, Boolean(image))
      }
      reader.readAsDataURL(file)
    },
    [image, loadImage],
  )

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  const handleSampleImage = useCallback(
    async (src: string) => {
      if (loadingSampleSrc) return
      setLoadingSampleSrc(src)
      try {
        const img = await loadHtmlImage(src)
        loadImage({ src, width: img.naturalWidth, height: img.naturalHeight }, Boolean(image))
      } finally {
        setLoadingSampleSrc(null)
      }
    },
    [image, loadImage, loadingSampleSrc],
  )

  const handleDownload = async () => {
    if (!image || isExporting) return
    setIsExporting(true)
    try {
      const dataUrl = await exportComposition({
        image,
        adjustments,
        filter,
        frame,
        shapes,
        texts,
        format: exportFormat,
      })
      const ext = exportFormat === 'jpeg' ? 'jpg' : exportFormat
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = `edited-image.${ext}`
      link.click()
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#0b0d12] dark:text-slate-100">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInput}
        className="hidden"
      />

      <EditorHeader
        exportFormat={exportFormat}
        isExporting={isExporting}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
        onFormatChange={setExportFormat}
        onUploadClick={() => fileInputRef.current?.click()}
        onDownload={handleDownload}
      />

      <div className="flex min-h-0 flex-1 flex-col-reverse overflow-hidden md:flex-row">
        <EditorSidebar
          mobileMenuOpen={mobileMenuOpen}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onCloseMobileMenu={() => setMobileMenuOpen(false)}
          onUploadClick={() => fileInputRef.current?.click()}
        />
        <CanvasStage
          fabricRef={fabricRef}
          previewSrc={previewSrc}
          loadingSampleSrc={loadingSampleSrc}
          onUploadClick={() => fileInputRef.current?.click()}
          onDropFile={handleFile}
          onSelectSample={handleSampleImage}
        />
      </div>
    </main>
  )
}
