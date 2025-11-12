import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'
import { visualizer } from 'rollup-plugin-visualizer'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [
    react(),
    // Bundle analyzer - génère stats.html après build
    visualizer({
      open: false, // Ne pas ouvrir automatiquement
      filename: 'dist/stats.html',
      gzipSize: true,
      brotliSize: true,
      template: 'treemap' // Options: 'treemap', 'sunburst', 'network'
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@services': path.resolve(__dirname, './src/services'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@mock-data': path.resolve(__dirname, '../mock-data')
    }
  },
  server: {
    port: 3000
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Séparer les dépendances React
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // Séparer jsPDF (bibliothèque PDF lourde)
          'pdf-vendor': ['jspdf', 'html2canvas'],
          // Séparer les utilitaires
          'utils': [
            './src/utils/constants.js',
            './src/utils/toast.js',
            './src/utils/pdfGenerator.js'
          ]
        }
      }
    },
    // Optimiser la taille des chunks
    chunkSizeWarningLimit: 600,
    // Minifier le code
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Supprimer les console.log en production
        drop_debugger: true
      }
    }
  }
})
