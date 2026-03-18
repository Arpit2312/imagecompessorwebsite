import { motion } from 'framer-motion'
import FormatSelector from './FormatSelector'
import { COMPRESSION_PROFILES, MAX_DIMENSIONS, QUALITY_LABELS } from '../constants/compressionProfiles'

function getQualityLabel(quality) {
  const match = QUALITY_LABELS.find((l) => quality >= l.min && quality <= l.max)
  return match || QUALITY_LABELS[1]
}

export default function ControlPanel({
  settings,
  updateSettings,
  resetSettings,
  applyProfile,
  onCompressAll,
  isCompressing,
  hasImages,
}) {
  const qualityInfo = getQualityLabel(settings.quality)

  return (
    <section className="max-w-4xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="rounded-2xl bg-bg-card/60 border border-primary/10 backdrop-blur-sm p-6 space-y-6"
      >
        {/* Section Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-heading font-bold text-text-primary">Compression Settings</h2>
          <button
            onClick={resetSettings}
            className="text-xs text-text-muted hover:text-secondary transition-colors font-body"
          >
            Reset to Defaults
          </button>
        </div>

        {/* Compression Profiles */}
        <div>
          <label className="text-xs font-body font-medium text-text-muted uppercase tracking-wider mb-3 block">
            Quick Presets
          </label>
          <div className="flex flex-wrap gap-2">
            {Object.entries(COMPRESSION_PROFILES).map(([key, profile]) => (
              <motion.button
                key={key}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => applyProfile(profile)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bg-card border border-primary/10 hover:border-primary/30 hover:bg-bg-card-hover transition-all text-sm font-body"
              >
                <span>{profile.icon}</span>
                <span className="text-text-primary font-medium">{profile.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Quality Slider */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-body font-medium text-text-muted uppercase tracking-wider">
              Quality
            </label>
            <div className="flex items-center gap-2">
              <span
                className="px-2 py-0.5 rounded-md text-xs font-body font-medium"
                style={{ backgroundColor: qualityInfo.color + '20', color: qualityInfo.color }}
              >
                {qualityInfo.label}
              </span>
              <span className="text-sm font-heading font-bold text-text-primary">{settings.quality}%</span>
            </div>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            value={settings.quality}
            onChange={(e) => updateSettings({ quality: parseInt(e.target.value) })}
            className="w-full h-2 rounded-full appearance-none cursor-pointer accent-primary"
            style={{
              background: `linear-gradient(to right, #6C63FF ${settings.quality}%, rgba(108,99,255,0.15) ${settings.quality}%)`,
            }}
          />
          <div className="flex justify-between text-[10px] text-text-muted/50 font-body mt-1">
            <span>Low</span>
            <span>Balanced</span>
            <span>High</span>
            <span>Lossless</span>
          </div>
        </div>

        {/* Max Dimensions */}
        <div>
          <label className="text-xs font-body font-medium text-text-muted uppercase tracking-wider mb-2 block">
            Max Dimension
          </label>
          <div className="flex flex-wrap gap-2">
            {MAX_DIMENSIONS.map((dim) => (
              <button
                key={dim.label}
                onClick={() => updateSettings({ maxWidth: dim.value, maxHeight: dim.value })}
                className={`px-3 py-1.5 rounded-lg text-sm font-body transition-all ${
                  settings.maxWidth === dim.value
                    ? 'bg-primary/15 text-primary border border-primary'
                    : 'bg-bg-card border border-primary/10 text-text-muted hover:border-primary/30'
                }`}
              >
                {dim.label}
              </button>
            ))}
          </div>
        </div>

        {/* Output Format */}
        <div>
          <label className="text-xs font-body font-medium text-text-muted uppercase tracking-wider mb-3 block">
            Output Format
          </label>
          <FormatSelector value={settings.format} onChange={(format) => updateSettings({ format })} />
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={settings.stripExif}
                onChange={(e) => updateSettings({ stripExif: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-10 h-5 rounded-full bg-bg-card border border-primary/20 peer-checked:bg-primary/30 peer-checked:border-primary transition-all" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-text-muted peer-checked:bg-primary peer-checked:translate-x-5 transition-all" />
            </div>
            <div>
              <span className="text-sm text-text-primary font-body font-medium">Strip EXIF Data</span>
              <p className="text-[10px] text-text-muted font-body">Removes GPS, camera info</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={settings.progressive}
                onChange={(e) => updateSettings({ progressive: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-10 h-5 rounded-full bg-bg-card border border-primary/20 peer-checked:bg-primary/30 peer-checked:border-primary transition-all" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-text-muted peer-checked:bg-primary peer-checked:translate-x-5 transition-all" />
            </div>
            <div>
              <span className="text-sm text-text-primary font-body font-medium">Progressive JPEG</span>
              <p className="text-[10px] text-text-muted font-body">Better loading experience</p>
            </div>
          </label>
        </div>

        {/* Compress All Button */}
        <div className="flex gap-3 pt-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onCompressAll}
            disabled={!hasImages || isCompressing}
            className={`flex-1 py-3 rounded-xl font-heading font-bold text-white text-sm transition-all ${
              hasImages && !isCompressing
                ? 'bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg hover:shadow-primary/30 cursor-pointer'
                : 'bg-primary/20 text-text-muted cursor-not-allowed'
            }`}
          >
            {isCompressing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Compressing...
              </span>
            ) : (
              '⚡ Compress All'
            )}
          </motion.button>
        </div>
      </motion.div>
    </section>
  )
}
