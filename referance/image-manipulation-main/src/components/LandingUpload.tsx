'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { useEditorStore } from '@/store/editorStore'

export function LandingUpload() {
  const router = useRouter()
  const loadImage = useEditorStore((s) => s.loadImage)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return
    setLoading(true)
    const reader = new FileReader()
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : ''
      if (!src) {
        setLoading(false)
        return
      }
      const img = new Image()
      img.onload = () => {
        loadImage({ src, width: img.naturalWidth, height: img.naturalHeight }, false)
        router.push('/editor')
      }
      img.onerror = () => setLoading(false)
      img.src = src
    }
    reader.onerror = () => setLoading(false)
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
    e.target.value = ''
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`mt-6 rounded-2xl border-2 border-dashed p-6 text-center transition sm:mt-8 sm:p-8 ${
        isDragging
          ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/30'
          : 'border-slate-300 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/60'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <p className="text-sm font-semibold text-slate-900 dark:text-white">
        Upload an image to start editing
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Drag and drop a PNG, JPG, or WEBP file here, or click to browse.
      </p>
      <button
        type="button"
        disabled={loading}
        onClick={() => fileInputRef.current?.click()}
        className="mt-5 inline-flex cursor-pointer items-center rounded-lg bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
      >
        {loading ? 'Opening Editor...' : 'Upload Image'}
      </button>
    </div>
  )
}
