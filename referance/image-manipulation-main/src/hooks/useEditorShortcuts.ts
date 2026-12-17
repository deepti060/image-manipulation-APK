import { useEffect } from 'react'
import { Textbox, type Canvas as FabricCanvas } from 'fabric'
import { useEditorStore } from '@/store/editorStore'

export function useEditorShortcuts(
  fabricRef: React.RefObject<FabricCanvas | null>,
  onApplyCrop?: () => void,
) {
  const selectedId = useEditorStore((s) => s.selectedId)
  const isCropping = useEditorStore((s) => s.isCropping)
  const isMosaicMode = useEditorStore((s) => s.isMosaicMode)
  const mosaicHasStrokes = useEditorStore((s) => s.mosaicHasStrokes)
  const setIsCropping = useEditorStore((s) => s.setIsCropping)
  const triggerMosaicApply = useEditorStore((s) => s.triggerMosaicApply)
  const triggerMosaicCancel = useEditorStore((s) => s.triggerMosaicCancel)
  const deleteSelected = useEditorStore((s) => s.deleteSelected)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isInputFocused =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      if (isInputFocused) return

      const active = fabricRef.current?.getActiveObject()
      const editingText = active instanceof Textbox && active.isEditing
      if (editingText) return

      const mod = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()

      if (isCropping) {
        if (event.key === 'Escape') {
          event.preventDefault()
          setIsCropping(false)
          return
        }
        if (event.key === 'Enter' && onApplyCrop) {
          event.preventDefault()
          onApplyCrop()
          return
        }
      }

      if (isMosaicMode) {
        if (event.key === 'Escape') {
          event.preventDefault()
          triggerMosaicCancel()
          return
        }
        if (event.key === 'Enter' && mosaicHasStrokes) {
          event.preventDefault()
          triggerMosaicApply()
          return
        }
      }

      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedId && !isCropping && !isMosaicMode) {
        event.preventDefault()
        deleteSelected(selectedId)
      } else if (mod && key === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
      } else if (mod && key === 'y') {
        event.preventDefault()
        redo()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    fabricRef,
    selectedId,
    isCropping,
    isMosaicMode,
    mosaicHasStrokes,
    setIsCropping,
    triggerMosaicApply,
    triggerMosaicCancel,
    deleteSelected,
    undo,
    redo,
    onApplyCrop,
  ])
}
