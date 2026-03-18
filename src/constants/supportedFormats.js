export const SUPPORTED_FORMATS = {
  'image/jpeg': { ext: 'jpg', label: 'JPEG', canOutput: true },
  'image/jpg': { ext: 'jpg', label: 'JPEG', canOutput: true },
  'image/png': { ext: 'png', label: 'PNG', canOutput: true },
  'image/webp': { ext: 'webp', label: 'WebP', canOutput: true },
  'image/avif': { ext: 'avif', label: 'AVIF', canOutput: true },
  'image/gif': { ext: 'gif', label: 'GIF', canOutput: false },
  'image/bmp': { ext: 'bmp', label: 'BMP', canOutput: false },
  'image/svg+xml': { ext: 'svg', label: 'SVG', canOutput: false },
}

export const ALLOWED_MIME_TYPES = Object.keys(SUPPORTED_FORMATS)

export const ALLOWED_EXTENSIONS = [
  '.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.bmp', '.svg',
]

export const OUTPUT_FORMATS = [
  { value: 'original', label: 'Original', description: 'Keep input format', icon: '📄' },
  { value: 'image/jpeg', label: 'JPEG', description: 'Best for photos', icon: '📸' },
  { value: 'image/png', label: 'PNG', description: 'Best for graphics with transparency', icon: '🎨' },
  { value: 'image/webp', label: 'WebP', description: '30% smaller than JPEG — recommended', icon: '🚀' },
  { value: 'image/avif', label: 'AVIF', description: 'Cutting edge, 50% smaller', icon: '✨' },
]

export const MAGIC_BYTES = {
  jpeg: [0xFF, 0xD8, 0xFF],
  png: [0x89, 0x50, 0x4E, 0x47],
  gif: [0x47, 0x49, 0x46, 0x38],
  bmp: [0x42, 0x4D],
  webp: [0x52, 0x49, 0x46, 0x46], // RIFF header
  avif: null, // AVIF uses ftyp box, checked differently
}

export const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
export const MAX_BATCH_SIZE = 200 * 1024 * 1024 // 200MB
export const MAX_FILE_COUNT = 20
export const MAX_COMPRESSIONS_PER_SESSION = 100
