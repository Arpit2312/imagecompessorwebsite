import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import JSZip from 'jszip'
import { formatFileSize, calculateTotalSavings } from '../utils/sizeFormatter'
import { buildOutputFilename } from '../utils/formatConverter'

export default function BatchDownload({ images }) {
  const [isZipping, setIsZipping] = useState(false)
  const [progress, setProgress] = useState(0)

  const completedImages = images.filter((img) => img.status === 'done' && img.compressedBlob)
  const stats = calculateTotalSavings(completedImages)

  const handleDownloadAll = async () => {
    if (completedImages.length === 0) return
    setIsZipping(true)
    setProgress(0)

    try {
      const zip = new JSZip()

      for (let i = 0; i < completedImages.length; i++) {
        const img = completedImages[i]
        const filename = buildOutputFilename(img.name, img.compressedFormat)
        zip.file(filename, img.compressedBlob)
        setProgress(Math.round(((i + 1) / completedImages.length) * 80))
      }

      const blob = await zip.generateAsync(
        { type: 'blob', compression: 'DEFLATE' },
        (metadata) => setProgress(80 + Math.round(metadata.percent * 0.2))
      )

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `squishit-compressed-${Date.now()}.zip`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      if (import.meta.env.DEV) console.error('ZIP creation failed:', err)
    } finally {
      setIsZipping(false)
      setProgress(0)
    }
  }

  if (completedImages.length < 2) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed bottom-0 left-0 right-0 z-40 bg-bg-card/95 backdrop-blur-xl border-t border-primary/20 shadow-2xl shadow-primary/5"
      >
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          {/* Stats */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
              <span className="text-lg">📦</span>
            </div>
            <div>
              <p className="text-sm font-heading font-bold text-text-primary">
                {completedImages.length} image{completedImages.length !== 1 ? 's' : ''} ready
              </p>
              <p className="text-xs text-text-muted font-body">
                Saved {formatFileSize(stats.savedBytes)} total ({stats.savedPercent}% reduction)
              </p>
            </div>
          </div>

          {/* Download Button */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleDownloadAll}
            disabled={isZipping}
            className="relative px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary/80 text-white font-heading font-bold text-sm hover:shadow-lg hover:shadow-primary/30 transition-all disabled:opacity-70 overflow-hidden min-w-[180px]"
          >
            {isZipping && (
              <motion.div
                className="absolute inset-0 bg-primary/30"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.2 }}
              />
            )}
            <span className="relative z-10">
              {isZipping ? `Zipping... ${progress}%` : '⬇ Download All as ZIP'}
            </span>
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
