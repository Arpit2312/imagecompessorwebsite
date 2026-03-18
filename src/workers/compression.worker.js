/**
 * Web Worker for image compression.
 * Receives image data and compression options, returns compressed blob.
 * 
 * Note: OffscreenCanvas is used when available for true off-thread rendering.
 * Falls back to posting back to main thread if OffscreenCanvas is not supported.
 */

self.onmessage = async function (e) {
  const { imageData, width, height, options } = e.data

  try {
    if (typeof OffscreenCanvas !== 'undefined') {
      const canvas = new OffscreenCanvas(width, height)
      const ctx = canvas.getContext('2d')

      // Create ImageBitmap from the transferred data
      const imageDataObj = new ImageData(
        new Uint8ClampedArray(imageData),
        width,
        height
      )
      ctx.putImageData(imageDataObj, 0, 0)

      const quality = Math.max(0.01, Math.min(1, (options.quality || 80) / 100))
      const format = options.format || 'image/jpeg'

      const blob = await canvas.convertToBlob({
        type: format,
        quality: format === 'image/png' ? undefined : quality,
      })

      const arrayBuffer = await blob.arrayBuffer()

      self.postMessage({
        success: true,
        data: arrayBuffer,
        size: blob.size,
        type: blob.type,
      }, [arrayBuffer])
    } else {
      // OffscreenCanvas not supported — signal main thread to handle
      self.postMessage({
        success: false,
        error: 'OffscreenCanvas not supported',
        fallback: true,
      })
    }
  } catch (err) {
    self.postMessage({
      success: false,
      error: err.message || 'Worker compression failed',
    })
  }
}
