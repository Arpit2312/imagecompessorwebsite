import { useState, useCallback, lazy, Suspense, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Helmet, HelmetProvider } from 'react-helmet-async'
import { Toaster, toast } from 'react-hot-toast'

import Header from './components/Header'
import Hero from './components/Hero'
import DropZone from './components/DropZone'
import ControlPanel from './components/ControlPanel'
import ImageCard from './components/ImageCard'
import ComparisonSlider from './components/ComparisonSlider'
import BatchDownload from './components/BatchDownload'
import AdSlot from './components/AdSlot'

import { useImageCompressor } from './hooks/useImageCompressor'
import { useFileValidator } from './hooks/useFileValidator'
import { generateFAQSchema, generateHowToSchema } from './utils/metaGenerator'
import { faqData } from './constants/faqData'

// Lazy load below-fold sections
const HowItWorks = lazy(() => import('./components/HowItWorks'))
const FAQ = lazy(() => import('./components/FAQ'))
const Footer = lazy(() => import('./components/Footer'))

function LazyFallback() {
  return <div className="h-48 animate-pulse bg-bg-card/20 rounded-2xl mx-4 max-w-5xl lg:mx-auto" />
}

export default function App() {
  const [darkMode, setDarkMode] = useState(true)
  const [comparisonImage, setComparisonImage] = useState(null)
  const [showShortcuts, setShowShortcuts] = useState(false)

  const {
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
  } = useImageCompressor()

  const { validateFiles, incrementCompressionCount } = useFileValidator()

  // Dark mode class toggle
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    document.documentElement.classList.toggle('light', !darkMode)
  }, [darkMode])

  // Handle file upload with validation
  const handleFilesReceived = useCallback(
    async (files) => {
      const result = await validateFiles(files)

      if (!result.valid && result.error) {
        toast.error(result.error, { duration: 5000 })
        return
      }

      if (result.rateWarning) {
        toast('⚠️ Approaching session limit (80/100 compressions)', { duration: 3000 })
      }

      if (result.error && result.sanitizedFiles.length > 0) {
        toast.error(`Some files skipped:\n${result.error}`, { duration: 5000 })
      }

      const newImages = await addImages(result.sanitizedFiles)
      if (newImages.length > 0) {
        toast.success(`${newImages.length} image${newImages.length > 1 ? 's' : ''} added!`, { duration: 2000 })
      }

      // Check if it was a paste
      if (files.length === 1 && files[0]?.type?.startsWith('image/')) {
        // Could be from clipboard, show paste toast only if there's no toast already visible
      }
    },
    [validateFiles, addImages]
  )

  // Handle compress all with rate limit tracking
  const handleCompressAll = useCallback(async () => {
    incrementCompressionCount(images.length)
    await compressAll()
    toast.success('All images compressed! 🎉', { duration: 3000 })
  }, [compressAll, images.length, incrementCompressionCount])

  // Handle single compress
  const handleCompressSingle = useCallback(async (imageId) => {
    incrementCompressionCount(1)
    await compressSingle(imageId)
  }, [compressSingle, incrementCompressionCount])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+A: Compress all
      if ((e.ctrlKey || e.metaKey) && e.key === 'a' && images.length > 0) {
        e.preventDefault()
        handleCompressAll()
      }
      // Ctrl+D: Download all
      if ((e.ctrlKey || e.metaKey) && e.key === 'd' && images.some(i => i.status === 'done')) {
        e.preventDefault()
        document.querySelector('[data-download-all]')?.click()
      }
      // Escape: Clear all or close comparison
      if (e.key === 'Escape') {
        if (comparisonImage) {
          setComparisonImage(null)
        } else if (showShortcuts) {
          setShowShortcuts(false)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [images, handleCompressAll, comparisonImage, showShortcuts])

  // Generate JSON-LD schemas
  const faqSchema = generateFAQSchema(faqData)
  const howToSchema = generateHowToSchema()

  return (
    <HelmetProvider>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(howToSchema)}</script>
      </Helmet>

      <div className={`min-h-screen font-body transition-colors duration-300 ${
        darkMode ? 'bg-bg-dark text-text-primary' : 'bg-gray-50 text-gray-900'
      }`}>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: darkMode ? '#16161F' : '#fff',
              color: darkMode ? '#F0EFFF' : '#111',
              border: '1px solid rgba(108,99,255,0.2)',
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: 'Inter, sans-serif',
            },
          }}
        />

        <Header darkMode={darkMode} setDarkMode={setDarkMode} />

        <main>
          <Hero />

          {/* Ad: Below hero */}
          <div className="max-w-4xl mx-auto px-4">
            <AdSlot slot="hero-bottom" format="horizontal" className="my-4" />
          </div>

          <DropZone onFilesReceived={handleFilesReceived} imageCount={images.length} />

          {images.length > 0 && (
            <>
              <ControlPanel
                settings={settings}
                updateSettings={updateSettings}
                resetSettings={resetSettings}
                applyProfile={applyProfile}
                onCompressAll={handleCompressAll}
                isCompressing={isCompressing}
                hasImages={images.length > 0}
              />

              {/* Image Grid */}
              <section className="max-w-4xl mx-auto px-4 py-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-heading font-bold text-text-primary">
                    Supported Image Formats
                  </h2>
                  <button
                    onClick={clearAll}
                    className="text-xs text-text-muted hover:text-secondary transition-colors font-body"
                  >
                    Clear all ({images.length})
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <AnimatePresence mode="popLayout">
                    {images.map((image, index) => (
                      <ImageCard
                        key={image.id}
                        image={image}
                        index={index}
                        onCompress={handleCompressSingle}
                        onRemove={removeImage}
                        onDownload={downloadSingle}
                        onQualityOverride={setQualityOverride}
                        onOpenComparison={setComparisonImage}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </section>

              {/* Ad: Between images and batch download */}
              {images.filter(i => i.status === 'done').length >= 2 && (
                <div className="max-w-sm mx-auto px-4 py-4">
                  <AdSlot slot="mid-content" format="rectangle" />
                </div>
              )}
            </>
          )}

          <Suspense fallback={<LazyFallback />}>
            <HowItWorks />
          </Suspense>

          <Suspense fallback={<LazyFallback />}>
            <FAQ />
          </Suspense>

          {/* Ad: Below FAQ */}
          <div className="max-w-4xl mx-auto px-4">
            <AdSlot slot="faq-bottom" format="horizontal" className="my-4" />
          </div>
        </main>

        <Suspense fallback={<LazyFallback />}>
          <Footer />
        </Suspense>

        {/* Comparison Slider Modal */}
        {comparisonImage && (
          <ComparisonSlider
            image={comparisonImage}
            onClose={() => setComparisonImage(null)}
          />
        )}

        {/* Batch Download Bar */}
        <BatchDownload images={images} />

        {/* Keyboard Shortcuts Toggle */}
        <button
          onClick={() => setShowShortcuts(!showShortcuts)}
          className="fixed bottom-20 right-4 w-10 h-10 rounded-xl bg-bg-card border border-primary/20 flex items-center justify-center text-text-muted hover:text-text-primary hover:border-primary/40 transition-all z-30"
          aria-label="Keyboard shortcuts"
        >
          <span className="text-sm">⌨</span>
        </button>

        {/* Shortcuts Panel */}
        <AnimatePresence>
          {showShortcuts && (
            <div
              className="fixed inset-0 z-50 bg-bg-dark/50 backdrop-blur-sm flex items-center justify-center"
              onClick={() => setShowShortcuts(false)}
            >
              <div
                className="bg-bg-card border border-primary/20 rounded-2xl p-6 max-w-xs w-full shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-sm font-heading font-bold text-text-primary mb-4">Keyboard Shortcuts</h3>
                <div className="space-y-3">
                  {[
                    { keys: 'Ctrl+V', desc: 'Paste image' },
                    { keys: 'Ctrl+A', desc: 'Compress all' },
                    { keys: 'Ctrl+D', desc: 'Download all' },
                    { keys: 'Escape', desc: 'Close / Clear' },
                  ].map((s) => (
                    <div key={s.keys} className="flex items-center justify-between">
                      <kbd className="px-2 py-1 rounded-md bg-bg-dark border border-primary/10 text-xs font-body text-text-primary">
                        {s.keys}
                      </kbd>
                      <span className="text-xs text-text-muted font-body">{s.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </HelmetProvider>
  )
}
