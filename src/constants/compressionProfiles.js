export const COMPRESSION_PROFILES = {
  web: {
    label: 'Web',
    icon: '🌐',
    description: 'Optimized for websites',
    quality: 82,
    format: 'image/webp',
    maxWidth: 1920,
    maxHeight: null,
    stripExif: true,
    progressive: true,
  },
  email: {
    label: 'Email',
    icon: '📧',
    description: 'Small file size for emails',
    quality: 70,
    format: 'image/jpeg',
    maxWidth: 1280,
    maxHeight: null,
    stripExif: true,
    progressive: true,
  },
  social: {
    label: 'Social Media',
    icon: '📱',
    description: 'Perfect for social platforms',
    quality: 85,
    format: 'image/jpeg',
    maxWidth: 1080,
    maxHeight: null,
    stripExif: true,
    progressive: true,
  },
  thumbnail: {
    label: 'Thumbnail',
    icon: '🖼️',
    description: 'Tiny previews & thumbnails',
    quality: 75,
    format: 'image/webp',
    maxWidth: 320,
    maxHeight: null,
    stripExif: true,
    progressive: true,
  },
  lossless: {
    label: 'Lossless',
    icon: '💎',
    description: 'Maximum quality, no loss',
    quality: 100,
    format: 'image/png',
    maxWidth: null,
    maxHeight: null,
    stripExif: false,
    progressive: false,
  },
}

export const MAX_DIMENSIONS = [
  { value: null, label: 'Original' },
  { value: 1920, label: '1920px' },
  { value: 1280, label: '1280px' },
  { value: 800, label: '800px' },
  { value: 640, label: '640px' },
  { value: 320, label: '320px' },
]

export const QUALITY_LABELS = [
  { min: 1, max: 30, label: 'Low', color: '#FF6584' },
  { min: 31, max: 60, label: 'Balanced', color: '#FFB347' },
  { min: 61, max: 85, label: 'High', color: '#4ADE80' },
  { min: 86, max: 100, label: 'Lossless', color: '#6C63FF' },
]

export const DEFAULT_SETTINGS = {
  quality: 80,
  format: 'original',
  maxWidth: null,
  maxHeight: null,
  stripExif: true,
  progressive: true,
}
