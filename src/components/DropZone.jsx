import { useRef } from 'react'
import { motion } from 'framer-motion'
import { useDragDrop } from '../hooks/useDragDrop'

export default function DropZone({ onFilesReceived, imageCount }) {
  const fileInputRef = useRef(null)
  const { isDragging, handleDragEnter, handleDragLeave, handleDragOver, handleDrop } = useDragDrop(onFilesReceived)

  const handleClick = () => fileInputRef.current?.click()

  const handleFileChange = (e) => {
    const files = e.target.files
    if (files && files.length > 0) {
      onFilesReceived(Array.from(files))
      e.target.value = '' // Reset so same file can be re-selected
    }
  }

  return (
    <section id="dropzone" className="max-w-4xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        onClick={handleClick}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 min-h-[320px] flex flex-col items-center justify-center gap-4 group ${
          isDragging
            ? 'border-primary bg-primary/10 scale-[1.02]'
            : 'border-primary/30 bg-bg-card/40 hover:border-primary/60 hover:bg-bg-card/60'
        }`}
      >
        {/* Animated border glow */}
        <div
          className={`absolute inset-0 rounded-2xl transition-opacity duration-300 pointer-events-none ${
            isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'
          }`}
          style={{
            background: 'linear-gradient(135deg, rgba(108,99,255,0.1) 0%, transparent 50%, rgba(255,101,132,0.1) 100%)',
          }}
        />

        {/* Icon */}
        <motion.div
          animate={isDragging ? { scale: 1.15, rotate: 5 } : { scale: 1, rotate: 0 }}
          className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center"
        >
          <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
        </motion.div>

        {/* Text */}
        <div className="text-center z-10">
          <p className="text-text-primary font-heading font-semibold text-lg mb-1">
            {isDragging ? 'Drop your images here!' : 'Drag & drop images here'}
          </p>
          <p className="text-text-muted font-body text-sm">
            or <span className="text-primary font-medium underline underline-offset-2">browse files</span> · Paste with Ctrl+V
          </p>
        </div>

        {/* Format badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
          {['JPG', 'PNG', 'WebP', 'AVIF', 'GIF', 'BMP', 'SVG'].map((fmt) => (
            <span key={fmt} className="px-2 py-0.5 rounded-md bg-bg-card border border-primary/10 text-xs font-body text-text-muted">
              {fmt}
            </span>
          ))}
        </div>

        {/* Max info */}
        <p className="text-xs text-text-muted/60 font-body mt-1">
          Up to 20 images · Max 50MB each
        </p>

        {/* File count badge when dragging */}
        {isDragging && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-primary flex items-center justify-center"
          >
            <span className="text-white font-heading font-bold text-sm">+</span>
          </motion.div>
        )}

        {/* Image count badge */}
        {imageCount > 0 && (
          <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-success/10 border border-success/20">
            <span className="text-xs font-body text-success font-medium">
              {imageCount} image{imageCount !== 1 ? 's' : ''} loaded
            </span>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp,image/avif,image/gif,image/bmp,image/svg+xml"
          multiple
          className="hidden"
          onChange={handleFileChange}
          aria-label="Upload images"
        />
      </motion.div>
    </section>
  )
}
