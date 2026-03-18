import { useCallback, useEffect, useState } from 'react'

/**
 * Hook: useDragDrop
 * Handles drag-and-drop state and clipboard paste for the dropzone.
 */
export function useDragDrop(onFilesReceived) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragCount, setDragCount] = useState(0)

  const handleDragEnter = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragCount((prev) => {
      if (prev === 0) setIsDragging(true)
      return prev + 1
    })
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragCount((prev) => {
      const next = prev - 1
      if (next === 0) setIsDragging(false)
      return next
    })
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
      setDragCount(0)

      const files = e.dataTransfer?.files
      if (files && files.length > 0) {
        onFilesReceived(Array.from(files))
      }
    },
    [onFilesReceived]
  )

  // Global clipboard paste support (Ctrl+V / Cmd+V)
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items
      if (!items) return

      const imageFiles = []
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (file) imageFiles.push(file)
        }
      }

      if (imageFiles.length > 0) {
        e.preventDefault()
        onFilesReceived(imageFiles)
      }
    }

    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [onFilesReceived])

  return {
    isDragging,
    dragCount,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
  }
}
