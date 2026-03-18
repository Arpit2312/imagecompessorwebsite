import { SUPPORTED_FORMATS } from '../constants/supportedFormats'

/**
 * Get the file extension for a given MIME type.
 */
export function getExtensionForMime(mime) {
  const format = SUPPORTED_FORMATS[mime]
  return format ? format.ext : 'bin'
}

/**
 * Get a display label for a MIME type.
 */
export function getLabelForMime(mime) {
  const format = SUPPORTED_FORMATS[mime]
  return format ? format.label : 'Unknown'
}

/**
 * Build a filename for the compressed output.
 */
export function buildOutputFilename(originalName, outputMime) {
  const baseName = originalName.replace(/\.[^.]+$/, '')
  const ext = getExtensionForMime(outputMime)
  return `${baseName}-squished.${ext}`
}

/**
 * Check if a given MIME type can be used as an output format.
 */
export function canOutputFormat(mime) {
  const format = SUPPORTED_FORMATS[mime]
  return format ? format.canOutput : false
}

/**
 * Get the appropriate output MIME type based on user selection.
 */
export function resolveOutputFormat(inputMime, selectedFormat) {
  if (!selectedFormat || selectedFormat === 'original') {
    // For formats that can't be output directly, fallback to PNG
    if (!canOutputFormat(inputMime)) {
      return 'image/png'
    }
    return inputMime
  }
  return selectedFormat
}
