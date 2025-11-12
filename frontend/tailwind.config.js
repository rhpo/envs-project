/* eslint-env node */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        sahara: '#E8B86D',
        oasis: '#52A675',
        mediterranean: '#4A9FD8',
        coral: '#FF6B6B',
        amber: '#FFB74D',
        sky: '#87CEEB',
        terracotta: '#D87A5A',
        mint: '#A8E6CF',
        cream: '#FFFBF5',
        beige: '#FFF8E7',
        card: '#FFFFFF',
        section: '#FAF3E0',
        text: '#3D3D3D',
        secondary: '#8B7E74'
      },
      borderRadius: {
        'lg': '12px',
        'xl': '16px'
      }
    }
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/typography')],
}
