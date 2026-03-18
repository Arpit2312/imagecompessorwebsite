import { useCallback } from 'react'
import {
  ALLOWED_MIME_TYPES,
  MAGIC_BYTES,
  MAX_FILE_SIZE,
  MAX_BATCH_SIZE,
  MAX_FILE_COUNT,
  MAX_COMPRESSIONS_PER_SESSION,
} from '../constants/supportedFormats'

/**
 * Verify file identity via magic bytes (file signature).
 */
async function verifyMagicBytes(file) {
  try {
    const buffer = await file.slice(0, 12).arrayBuffer()
    const bytes = new Uint8Array(buffer)

    // JPEG: FF D8 FF
    if (bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) return true
    // PNG: 89 50 4E 47
    if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return true
    // GIF: 47 49 46 38
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return true
    // BMP: 42 4D
    if (bytes[0] === 0x42 && bytes[1] === 0x4D) return true
    // WebP: 52 49 46 46 (RIFF header)
    if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) return true
    // AVIF: check for 'ftyp' box at offset 4
    if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) return true
    // SVG: starts with '<' (text-based)
    if (bytes[0] === 0x3C) return true

    return false
  } catch {
    return false
  }
}

/**
 * Sanitize a filename to prevent path traversal and special char injection.
 */
function sanitizeFileName(name) {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/\.{2,}/g, '.')
    .substring(0, 100)
}

/**
 * Sanitize SVG content by stripping dangerous elements and attributes.
 */
function sanitizeSVG(svgText) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(svgText, 'image/svg+xml')

  // Remove <script> tags
  doc.querySelectorAll('script').forEach((el) => el.remove())
  // Remove <foreignObject> elements
  doc.querySelectorAll('foreignObject').forEach((el) => el.remove())

  // Remove all on* event attributes and dangerous hrefs
  const allElements = doc.querySelectorAll('*')
  allElements.forEach((el) => {
    const attrs = Array.from(el.attributes)
    attrs.forEach((attr) => {
      if (attr.name.startsWith('on')) {
        el.removeAttribute(attr.name)
      }
      if (
        (attr.name === 'href' || attr.name === 'xlink:href') &&
        (attr.value.trim().startsWith('javascript:') || attr.value.trim().startsWith('data:'))
      ) {
        el.removeAttribute(attr.name)
      }
    })
  })

  const serializer = new XMLSerializer()
  return serializer.serializeToString(doc)
}

/**
 * Check rate limiting — max compressions per session.
 */
function checkRateLimit() {
  try {
    const count = parseInt(sessionStorage.getItem('squishit_compressions') || '0', 10)
    if (count >= MAX_COMPRESSIONS_PER_SESSION) {
      return { allowed: false, count, warning: false }
    }
    if (count >= MAX_COMPRESSIONS_PER_SESSION * 0.8) {
      return { allowed: true, count, warning: true }
    }
    return { allowed: true, count, warning: false }
  } catch {
    return { allowed: true, count: 0, warning: false }
  }
}

function incrementCompressionCount(num = 1) {
  try {
    const count = parseInt(sessionStorage.getItem('squishit_compressions') || '0', 10)
    sessionStorage.setItem('squishit_compressions', String(count + num))
  } catch {
    // sessionStorage may be unavailable
  }
}

/**
 * Hook: useFileValidator
 * Validates files for type, size, and security before processing.
 */
export function useFileValidator() {
  const validateFiles = useCallback(async (files) => {
    const errors = []
    const sanitizedFiles = []
    const fileArray = Array.from(files)

    // Check file count
    if (fileArray.length > MAX_FILE_COUNT) {
      return {
        valid: false,
        error: `Too many files. Maximum ${MAX_FILE_COUNT} images at once.`,
        sanitizedFiles: [],
      }
    }

    // Check rate limit
    const rateLimit = checkRateLimit()
    if (!rateLimit.allowed) {
      return {
        valid: false,
        error: 'Session limit reached (100 compressions). Refresh the page to continue.',
        sanitizedFiles: [],
      }
    }

    // Check total batch size
    const totalSize = fileArray.reduce((sum, f) => sum + f.size, 0)
    if (totalSize > MAX_BATCH_SIZE) {
      return {
        valid: false,
        error: 'Total batch size exceeds 200MB. Please reduce the number of files.',
        sanitizedFiles: [],
      }
    }

    for (const file of fileArray) {
      // Check MIME type
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        errors.push(`${file.name}: Unsupported format (${file.type || 'unknown'})`)
        continue
      }

      // Check file size
      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: File too large. Maximum 50MB per image.`)
        continue
      }

      // Verify magic bytes
      const validMagic = await verifyMagicBytes(file)
      if (!validMagic) {
        errors.push(`${file.name}: File content doesn't match a known image format.`)
        continue
      }

      // Handle SVG sanitization
      if (file.type === 'image/svg+xml') {
        try {
          const text = await file.text()
          const sanitized = sanitizeSVG(text)
          const sanitizedBlob = new Blob([sanitized], { type: 'image/svg+xml' })
          const sanitizedFile = new File([sanitizedBlob], sanitizeFileName(file.name), {
            type: 'image/svg+xml',
          })
          sanitizedFiles.push(sanitizedFile)
        } catch {
          errors.push(`${file.name}: Failed to process SVG file.`)
        }
        continue
      }

      // Create file with sanitized name
      const safeName = sanitizeFileName(file.name)
      const cleanFile = new File([file], safeName, { type: file.type })
      sanitizedFiles.push(cleanFile)
    }

    if (sanitizedFiles.length === 0 && errors.length > 0) {
      return {
        valid: false,
        error: errors.join('\n'),
        sanitizedFiles: [],
      }
    }

    return {
      valid: sanitizedFiles.length > 0,
      error: errors.length > 0 ? errors.join('\n') : null,
      sanitizedFiles,
      rateWarning: rateLimit.warning,
    }
  }, [])

  return { validateFiles, incrementCompressionCount, checkRateLimit }
}
