export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const k = 1024
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  const size = (bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)
  return `${size} ${units[i]}`
}

export function calculateSavings(originalSize, compressedSize) {
  if (originalSize === 0) return 0
  return Math.round(((originalSize - compressedSize) / originalSize) * 100)
}

export function calculateTotalSavings(images) {
  const totalOriginal = images.reduce((sum, img) => sum + (img.originalSize || 0), 0)
  const totalCompressed = images.reduce((sum, img) => sum + (img.compressedSize || 0), 0)
  return {
    originalTotal: totalOriginal,
    compressedTotal: totalCompressed,
    savedBytes: totalOriginal - totalCompressed,
    savedPercent: calculateSavings(totalOriginal, totalCompressed),
  }
}

export function getCompressionRatio(originalSize, compressedSize) {
  if (compressedSize === 0) return '∞:1'
  const ratio = (originalSize / compressedSize).toFixed(1)
  return `${ratio}:1`
}
