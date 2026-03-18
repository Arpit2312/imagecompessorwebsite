import { motion } from 'framer-motion'

const steps = [
  {
    number: '01',
    icon: '📤',
    title: 'Upload your image',
    description: 'Drag, drop, or paste. Supports JPG, PNG, WebP, AVIF, GIF, BMP, and SVG formats. Up to 20 images at once.',
  },
  {
    number: '02',
    icon: '⚙️',
    title: 'Adjust settings',
    description: 'Choose quality, output format, and max dimensions. Use preset profiles for quick optimization.',
  },
  {
    number: '03',
    icon: '⬇️',
    title: 'Download',
    description: 'Your compressed image is ready instantly. Download individually or batch download as ZIP.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="max-w-5xl mx-auto px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-14"
      >
        <h2 className="text-3xl sm:text-4xl font-heading font-bold text-text-primary mb-4">
          How to Compress Images Online for Free
        </h2>
        <p className="text-text-muted font-body text-lg max-w-2xl mx-auto">
          Compress your images in three simple steps — no sign-up, no uploads to servers.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6">
        {steps.map((step, index) => (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.15, duration: 0.5 }}
            className="relative group"
          >
            <div className="rounded-2xl bg-bg-card/60 border border-primary/10 backdrop-blur-sm p-8 text-center hover:border-primary/25 hover:bg-bg-card-hover transition-all h-full">
              {/* Number */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-primary/10 border border-primary/20">
                <span className="text-xs font-heading font-bold text-primary">{step.number}</span>
              </div>

              {/* Icon */}
              <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                {step.icon}
              </div>

              {/* Content */}
              <h3 className="text-lg font-heading font-bold text-text-primary mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-text-muted font-body leading-relaxed">
                {step.description}
              </p>
            </div>

            {/* Connector Arrow (between cards on desktop) */}
            {index < steps.length - 1 && (
              <div className="hidden md:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                <svg className="w-6 h-6 text-primary/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </section>
  )
}
