import { useState, useCallback, useRef } from 'react'
import { compressImage, compressWithLibrary, generateThumbnail } from '../utils/compressionEngine'
import { resolveOutputFormat, buildOutputFilename } from '../utils/formatConverter'
import { DEFAULT_SETTINGS } from '../constants/compressionProfiles'

let idCounter = 0
function generateId() {
  return `img_${Date.now()}_${++idCounter}`
}

/**
 * Hook: useImageCompressor
 * Manages the full lifecycle of uploaded images:
 * adding, compressing, removing, downloading.
 */
export function useImageCompressor() {
  const [images, setImages] = useState([])
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS })
  const [isCompressing, setIsCompressing] = useState(false)
  const blobUrlsRef = useRef([])

  // Track blob URLs for cleanup
  const trackBlobUrl = useCallback((url) => {
    blobUrlsRef.current.push(url)
  }, [])

  const revokeBlobUrl = useCallback((url) => {
    if (url) {
      URL.revokeObjectURL(url)
      blobUrlsRef.current = blobUrlsRef.current.filter((u) => u !== url)
    }
  }, [])

  // Add new images from validated files
  const addImages = useCallback(async (files) => {
    const newImages = []
    for (const file of files) {
      try {
        const thumb = await generateThumbnail(file)
        trackBlobUrl(thumb.url)
        newImages.push({
          id: generateId(),
          file,
          name: file.name,
          originalSize: file.size,
          width: thumb.width,
          height: thumb.height,
          thumbnailUrl: thumb.url,
          compressedBlob: null,
          compressedUrl: null,
          compressedSize: null,
          compressedWidth: null,
          compressedHeight: null,
          compressedFormat: null,
          status: 'idle', // idle | compressing | done | error
          error: null,
          qualityOverride: null,
        })
      } catch {
        // Skip files that can't generate thumbnails
        if (import.meta.env.DEV) console.error('Failed to generate thumbnail for', file.name)
      }
    }
    setImages((prev) => [...prev, ...newImages])
    return newImages
  }, [trackBlobUrl])

  // Compress a single image
  const compressSingle = useCallback(async (imageId, overrideSettings = null) => {
    setImages((prev) =>
      prev.map((img) =>
        img.id === imageId ? { ...img, status: 'compressing', error: null } : img
      )
    )

    try {
      const currentImages = await new Promise((resolve) =>
        setImages((prev) => {
          resolve(prev)
          return prev
        })
      )
      const image = currentImages.find((img) => img.id === imageId)
      if (!image) return

      const activeSettings = overrideSettings || settings
      const quality = image.qualityOverride !== null ? image.qualityOverride : activeSettings.quality
      const outputFormat = resolveOutputFormat(image.file.type, activeSettings.format)

      const options = {
        quality,
        maxWidth: activeSettings.maxWidth,
        maxHeight: activeSettings.maxHeight,
        format: outputFormat,
        stripExif: activeSettings.stripExif,
        progressive: activeSettings.progressive,
      }

      let result
      // Use library fallback for PNG files for better optimization
      if (image.file.type === 'image/png' && outputFormat === 'image/png') {
        try {
          result = await compressWithLibrary(image.file, options)
        } catch {
          result = await compressImage(image.file, options)
        }
      } else {
        result = await compressImage(image.file, options)
      }

      const compressedUrl = URL.createObjectURL(result.blob)
      trackBlobUrl(compressedUrl)

      setImages((prev) =>
        prev.map((img) =>
          img.id === imageId
            ? {
                ...img,
                compressedBlob: result.blob,
                compressedUrl,
                compressedSize: result.blob.size,
                compressedWidth: result.width || img.width,
                compressedHeight: result.height || img.height,
                compressedFormat: result.format,
                status: 'done',
                error: null,
              }
            : img
        )
      )
    } catch (err) {
      const errorMsg = 'Compression failed. Please try again.'
      if (import.meta.env.DEV) console.error(err)
      setImages((prev) =>
        prev.map((img) =>
          img.id === imageId ? { ...img, status: 'error', error: errorMsg } : img
        )
      )
    }
  }, [settings, trackBlobUrl])

  // Compress all images
  const compressAll = useCallback(async () => {
    setIsCompressing(true)
    const currentImages = await new Promise((resolve) =>
      setImages((prev) => {
        resolve(prev)
        return prev
      })
    )

    for (const image of currentImages) {
      if (image.status !== 'compressing') {
        await compressSingle(image.id)
      }
    }
    setIsCompressing(false)
  }, [compressSingle])

  // Remove an image and clean up blob URLs
  const removeImage = useCallback((imageId) => {
    setImages((prev) => {
      const image = prev.find((img) => img.id === imageId)
      if (image) {
        revokeBlobUrl(image.thumbnailUrl)
        revokeBlobUrl(image.compressedUrl)
      }
      return prev.filter((img) => img.id !== imageId)
    })
  }, [revokeBlobUrl])

  // Clear all images
  const clearAll = useCallback(() => {
    setImages((prev) => {
      prev.forEach((img) => {
        revokeBlobUrl(img.thumbnailUrl)
        revokeBlobUrl(img.compressedUrl)
      })
      return []
    })
  }, [revokeBlobUrl])

  // Update quality override for a single image
  const setQualityOverride = useCallback((imageId, quality) => {
    setImages((prev) =>
      prev.map((img) =>
        img.id === imageId ? { ...img, qualityOverride: quality } : img
      )
    )
  }, [])

  // Download a single compressed image
  const downloadSingle = useCallback((imageId) => {
    const image = images.find((img) => img.id === imageId)
    if (!image || !image.compressedBlob) return

    const filename = buildOutputFilename(image.name, image.compressedFormat)
    const url = URL.createObjectURL(image.compressedBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [images])

  // Update global settings
  const updateSettings = useCallback((newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }))
  }, [])

  // Reset settings to defaults
  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS })
  }, [])

  // Apply a compression profile
  const applyProfile = useCallback((profile) => {
    setSettings({
      quality: profile.quality,
      format: profile.format,
      maxWidth: profile.maxWidth,
      maxHeight: profile.maxHeight,
      stripExif: profile.stripExif,
      progressive: profile.progressive,
    })
  }, [])

  return {
    images,
    settings,
    isCompressing,
    addImages,
    compressSingle,
    compressAll,
    removeImage,
    clearAll,
    setQualityOverride,
    downloadSingle,
    updateSettings,
    resetSettings,
    applyProfile,
  }
}
