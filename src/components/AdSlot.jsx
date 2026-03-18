import { useEffect, useRef } from 'react'

export default function AdSlot({ slot = '', format = 'auto', className = '' }) {
  const adRef = useRef(null)
  const pushed = useRef(false)

  useEffect(() => {
    // Only render in production
    if (!import.meta.env.PROD) return
    if (pushed.current) return

    try {
      if (window.adsbygoogle && adRef.current) {
        window.adsbygoogle.push({})
        pushed.current = true
      }
    } catch (e) {
      // AdSense may not be loaded
    }
  }, [])

  // Don't render in development
  if (!import.meta.env.PROD) {
    return (
      <div
        className={`flex items-center justify-center bg-bg-card/30 border border-dashed border-primary/10 rounded-xl ${className}`}
        style={{ minHeight: '50px' }}
        aria-label="Advertisement placeholder"
      >
        <span className="text-xs text-text-muted/30 font-body">Ad Slot</span>
      </div>
    )
  }

  return (
    <div className={`flex items-center justify-center ${className}`} style={{ minHeight: '50px' }}>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: 'block', minHeight: '50px' }}
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
        aria-label="Advertisement"
      />
    </div>
  )
}
