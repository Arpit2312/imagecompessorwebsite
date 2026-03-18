export function generateFAQSchema(faqItems) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

export function generateHowToSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Compress Images Online for Free',
    description: 'Compress your images in 3 simple steps using SquishIt — free, fast, and private.',
    step: [
      {
        '@type': 'HowToStep',
        name: 'Upload your image',
        text: 'Drag and drop your image, browse your files, or paste from clipboard. SquishIt supports JPG, PNG, WebP, AVIF, GIF, BMP, and SVG formats.',
      },
      {
        '@type': 'HowToStep',
        name: 'Adjust compression settings',
        text: 'Choose your desired quality level, output format, and maximum dimensions. Use preset profiles for quick optimization.',
      },
      {
        '@type': 'HowToStep',
        name: 'Download your compressed image',
        text: 'Click download to save your optimized image. For multiple images, use the batch download feature to get all files as a ZIP.',
      },
    ],
  }
}
