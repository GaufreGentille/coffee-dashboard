import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      preserveEntrySignatures: 'strict',
      input: {
        index: fileURLToPath(new URL('./index.html', import.meta.url)),
        'kohidex-ownership': fileURLToPath(new URL('./src/kohidex-ownership.js', import.meta.url)),
      },
      output: {
        entryFileNames: ({ name }) => name === 'kohidex-ownership'
          ? 'assets/kohidex-ownership.js'
          : 'assets/[name]-[hash].js',
      },
    },
  },
})
