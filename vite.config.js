import { discoveryPages } from './discovery-build.js'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), {name:'relax-discovery',apply:'build',writeBundle(options){discoveryPages(options.dir)}}],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/')) return 'vendor';
          if (id.endsWith('/data/agenda.json')) return 'agenda';
          if (id.includes('/src/data/') && /activities\.json$/.test(id)) return 'imports';
        }
      }
    }
  },
  server: {
    port: 3000
  }
})
