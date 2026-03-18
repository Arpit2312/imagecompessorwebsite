import { motion } from 'framer-motion'
import { OUTPUT_FORMATS } from '../constants/supportedFormats'

export default function FormatSelector({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
      {OUTPUT_FORMATS.map((fmt) => {
        const isSelected = value === fmt.value
        return (
          <motion.button
            key={fmt.value}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onChange(fmt.value)}
            className={`relative flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all duration-200 ${
              isSelected
                ? 'bg-primary/15 border-primary shadow-lg shadow-primary/10'
                : 'bg-bg-card/60 border-primary/10 hover:border-primary/30 hover:bg-bg-card-hover'
            }`}
          >
            <span className="text-xl">{fmt.icon}</span>
            <span className={`text-sm font-heading font-semibold ${isSelected ? 'text-primary' : 'text-text-primary'}`}>
              {fmt.label}
            </span>
            <span className="text-[10px] text-text-muted font-body text-center leading-tight">
              {fmt.description}
            </span>
            {isSelected && (
              <motion.div
                layoutId="format-indicator"
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center"
              >
                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
