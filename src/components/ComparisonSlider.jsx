import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatFileSize } from '../utils/sizeFormatter'

export default function ComparisonSlider({ image, onClose }) {
  const [sliderPosition, setSliderPosition] = useState(50)
  const containerRef = useRef(null)
  const isDragging = useRef(false)

  const updatePosition = useCallback((clientX) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = clientX - rect.left
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100))
    setSliderPosition(percent)
  }, [])

  const handleMouseDown = useCallback((e) => {
    e.preventDefault()
    isDragging.current = true
    updatePosition(e.clientX)
  }, [updatePosition])

  const handleMouseMove = useCallback((e) => {
    if (!isDragging.current) return
    updatePosition(e.clientX)
  }, [updatePosition])

  const handleMouseUp = useCallback(() => {
    isDragging.current = false
  }, [])

  const handleTouchMove = useCallback((e) => {
    if (e.touches.length > 0) {
      updatePosition(e.touches[0].clientX)
    }
  }, [updatePosition])

  // Keyboard accessibility
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'ArrowLeft') {
      setSliderPosition((p) => Math.max(0, p - 2))
    } else if (e.key === 'ArrowRight') {
      setSliderPosition((p) => Math.min(100, p + 2))
    } else if (e.key === 'Escape') {
      onClose()
    }
  }, [onClose])

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [handleMouseMove, handleMouseUp])

  if (!image) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-bg-dark/90 backdrop-blur-xl flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl bg-bg-card rounded-2xl border border-primary/20 overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-primary/10">
            <h3 className="text-sm font-heading font-bold text-text-primary">Image Comparison</h3>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-card-hover transition-all"
              aria-label="Close comparison"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Comparison Area */}
          <div
            ref={containerRef}
            className="relative w-full aspect-video bg-bg-dark overflow-hidden cursor-col-resize select-none"
            onMouseDown={handleMouseDown}
            onTouchMove={handleTouchMove}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="slider"
            aria-label="Image comparison slider"
            aria-valuenow={Math.round(sliderPosition)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {/* Original (full width, behind) */}
            <img
              src={image.thumbnailUrl}
              alt="Original image"
              className="absolute inset-0 w-full h-full object-contain"
            />

            {/* Compressed (clipped) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${sliderPosition}%` }}
            >
              <img
                src={image.compressedUrl}
                alt="Compressed image"
                className="absolute inset-0 w-full h-full object-contain"
                style={{ width: `${containerRef.current ? containerRef.current.offsetWidth : 100}px`, maxWidth: 'none' }}
              />
            </div>

            {/* Slider Line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg"
              style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
            >
              {/* Slider Handle */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm shadow-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-bg-dark" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                </svg>
              </div>
            </div>

            {/* Labels */}
            <div className="absolute bottom-3 left-3 px-2 py-1 rounded-md bg-bg-dark/70 backdrop-blur-sm">
              <span className="text-[10px] text-text-primary font-body font-medium">
                Compressed: {formatFileSize(image.compressedSize)}
              </span>
            </div>
            <div className="absolute bottom-3 right-3 px-2 py-1 rounded-md bg-bg-dark/70 backdrop-blur-sm">
              <span className="text-[10px] text-text-primary font-body font-medium">
                Original: {formatFileSize(image.originalSize)}
              </span>
            </div>
          </div>

          {/* Footer info */}
          <div className="p-3 border-t border-primary/10 flex items-center justify-between text-xs text-text-muted font-body">
            <span>Use arrow keys or drag to compare</span>
            <span>Press Escape to close</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
