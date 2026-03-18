import { motion } from 'framer-motion'
import { formatFileSize, calculateSavings } from '../utils/sizeFormatter'
import { getLabelForMime } from '../utils/formatConverter'

export default function ImageCard({
  image,
  index,
  onCompress,
  onRemove,
  onDownload,
  onQualityOverride,
  onOpenComparison,
}) {
  const savings = image.compressedSize !== null ? calculateSavings(image.originalSize, image.compressedSize) : null

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="group rounded-xl bg-bg-card/60 border border-primary/10 hover:border-primary/25 backdrop-blur-sm overflow-hidden transition-all hover:shadow-lg hover:shadow-primary/5"
    >
      {/* Image Preview */}
      <div
        className="relative h-40 bg-bg-dark/50 overflow-hidden cursor-pointer"
        onClick={() => image.status === 'done' && onOpenComparison?.(image)}
      >
        <img
          src={image.status === 'done' && image.compressedUrl ? image.compressedUrl : image.thumbnailUrl}
          alt={`Preview of ${image.name}`}
          className="w-full h-full object-contain"
          loading="lazy"
        />

        {/* Status Overlay */}
        {image.status === 'compressing' && (
          <div className="absolute inset-0 bg-bg-dark/70 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <svg className="w-8 h-8 text-primary animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-xs text-text-muted font-body">Compressing...</span>
            </div>
          </div>
        )}

        {image.status === 'error' && (
          <div className="absolute inset-0 bg-bg-dark/70 flex items-center justify-center">
            <div className="flex flex-col items-center gap-1">
              <span className="text-2xl">✗</span>
              <span className="text-xs text-secondary font-body">{image.error}</span>
            </div>
          </div>
        )}

        {/* Done badge */}
        {image.status === 'done' && (
          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-success flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}

        {/* Remove button */}
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(image.id) }}
          className="absolute top-2 left-2 w-6 h-6 rounded-full bg-bg-dark/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-secondary/80"
          aria-label={`Remove ${image.name}`}
        >
          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Click to compare hint */}
        {image.status === 'done' && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-bg-dark/70 text-[10px] text-text-muted font-body opacity-0 group-hover:opacity-100 transition-opacity">
            Click to compare
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="p-3 space-y-2">
        {/* Filename */}
        <p className="text-xs text-text-primary font-body font-medium truncate" title={image.name}>
          {image.name}
        </p>

        {/* Size info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-text-muted font-body">
            <span>{formatFileSize(image.originalSize)}</span>
            {image.compressedSize !== null && (
              <>
                <span>→</span>
                <span className="text-text-primary font-medium">{formatFileSize(image.compressedSize)}</span>
              </>
            )}
          </div>

          {savings !== null && savings > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-success/10 text-success text-[10px] font-body font-medium">
              -{savings}%
            </span>
          )}
          {savings !== null && savings <= 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-secondary/10 text-secondary text-[10px] font-body font-medium">
              +{Math.abs(savings)}%
            </span>
          )}
        </div>

        {/* Dimensions & format */}
        <div className="flex items-center gap-2 text-[10px] text-text-muted font-body">
          <span>{image.width} × {image.height}</span>
          <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium">
            {image.compressedFormat ? getLabelForMime(image.compressedFormat) : getLabelForMime(image.file.type)}
          </span>
        </div>

        {/* Quality override */}
        <div className="flex items-center gap-2">
          <label className="text-[10px] text-text-muted font-body shrink-0">Quality:</label>
          <input
            type="range"
            min="1"
            max="100"
            value={image.qualityOverride !== null ? image.qualityOverride : 80}
            onChange={(e) => onQualityOverride(image.id, parseInt(e.target.value))}
            className="flex-1 h-1 rounded-full appearance-none cursor-pointer accent-primary"
            style={{
              background: `linear-gradient(to right, #6C63FF ${image.qualityOverride || 80}%, rgba(108,99,255,0.15) ${image.qualityOverride || 80}%)`,
            }}
          />
          <span className="text-[10px] text-text-primary font-body font-medium w-8 text-right">
            {image.qualityOverride !== null ? image.qualityOverride : 80}%
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => onCompress(image.id)}
            disabled={image.status === 'compressing'}
            className="flex-1 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-body font-medium hover:bg-primary/20 transition-colors disabled:opacity-40"
          >
            {image.status === 'compressing' ? 'Compressing...' : image.status === 'done' ? 'Re-compress' : 'Compress'}
          </button>
          {image.status === 'done' && (
            <button
              onClick={() => onDownload(image.id)}
              className="flex-1 py-1.5 rounded-lg bg-success/10 text-success text-xs font-body font-medium hover:bg-success/20 transition-colors"
            >
              ⬇ Download
            </button>
          )}
        </div>
      </div>
    </motion.div>
  )
}
