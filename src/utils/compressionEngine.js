import imageCompression from 'browser-image-compression'

/**
 * Core compression engine using the Canvas API.
 * Compresses an image with configurable quality, dimensions, and format.
 */
export async function compressImage(file, options = {}) {
  const {
    quality = 0.8,
    maxWidth = null,
    maxHeight = null,
    format = null,
    stripExif = true,
    progressive = true,
  } = options

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        try {
          let targetWidth = img.naturalWidth
          let targetHeight = img.naturalHeight

          // Scale down if max dimensions are set
          if (maxWidth && targetWidth > maxWidth) {
            const ratio = maxWidth / targetWidth
            targetWidth = maxWidth
            targetHeight = Math.round(targetHeight * ratio)
          }
          if (maxHeight && targetHeight > maxHeight) {
            const ratio = maxHeight / targetHeight
            targetHeight = maxHeight
            targetWidth = Math.round(targetWidth * ratio)
          }

          // Create canvas (canvas naturally strips EXIF data)
          const canvas = document.createElement('canvas')
          canvas.width = targetWidth
          canvas.height = targetHeight
          const ctx = canvas.getContext('2d')

          // Draw image — this strips EXIF metadata
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

          // Determine output MIME type
          const outputMime = format && format !== 'original'
            ? format
            : file.type === 'image/gif' || file.type === 'image/bmp' || file.type === 'image/svg+xml'
              ? 'image/png'
              : file.type

          // Convert quality from 1-100 scale to 0-1 for canvas
          const canvasQuality = Math.max(0.01, Math.min(1, quality / 100))

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Compression failed — unable to create blob'))
                return
              }
              resolve({
                blob,
                originalSize: file.size,
                compressedSize: blob.size,
                ratio: file.size > 0 ? ((file.size - blob.size) / file.size * 100).toFixed(1) : 0,
                width: targetWidth,
                height: targetHeight,
                format: outputMime,
              })
            },
            outputMime,
            canvasQuality
          )
        } catch (err) {
          reject(err)
        }
      }
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = e.target.result
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

/**
 * Fallback compression using browser-image-compression library.
 * Better for PNG-specific optimizations.
 */
export async function compressWithLibrary(file, options = {}) {
  const {
    quality = 0.8,
    maxWidth = null,
    maxHeight = null,
    format = null,
  } = options

  const libOptions = {
    maxSizeMB: 10,
    maxWidthOrHeight: maxWidth || maxHeight || undefined,
    useWebWorker: true,
    initialQuality: Math.max(0.01, Math.min(1, quality / 100)),
    fileType: format && format !== 'original' ? format : undefined,
  }

  try {
    const compressedBlob = await imageCompression(file, libOptions)
    return {
      blob: compressedBlob,
      originalSize: file.size,
      compressedSize: compressedBlob.size,
      ratio: file.size > 0 ? ((file.size - compressedBlob.size) / file.size * 100).toFixed(1) : 0,
      format: compressedBlob.type,
    }
  } catch (err) {
    throw new Error('Library compression failed')
  }
}

/**
 * Estimate compressed size without performing actual compression.
 * Used for live preview while adjusting the quality slider.
 */
export function estimateCompressedSize(originalSize, quality, format) {
  const formatFactors = {
    'image/jpeg': 0.85,
    'image/jpg': 0.85,
    'image/webp': 0.65,
    'image/avif': 0.50,
    'image/png': 1.0,
  }
  const factor = formatFactors[format] || 0.85
  return Math.round(originalSize * (quality / 100) * factor)
}

/**
 * Generate a thumbnail for preview purposes (200x200 max).
 * Saves memory by not displaying full-resolution images.
 */
export function generateThumbnail(file, size = 200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let w = img.naturalWidth
        let h = img.naturalHeight
        const scale = Math.min(size / w, size / h, 1)
        canvas.width = Math.round(w * scale)
        canvas.height = Math.round(h * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve({
                url: URL.createObjectURL(blob),
                width: img.naturalWidth,
                height: img.naturalHeight,
              })
            } else {
              reject(new Error('Thumbnail generation failed'))
            }
          },
          'image/jpeg',
          0.7
        )
      }
      img.onerror = () => reject(new Error('Failed to load image for thumbnail'))
      img.src = e.target.result
    }
    reader.onerror = () => reject(new Error('Failed to read file for thumbnail'))
    reader.readAsDataURL(file)
  })
}
