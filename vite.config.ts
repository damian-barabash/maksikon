import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// BASE_PATH: "/" for the custom domain (maksikon.pl)
const base = process.env.BASE_PATH || '/'

export default defineConfig({
  base,
  plugins: [react()],
  build: { cssCodeSplit: true, assetsInlineLimit: 2048 },
  ssgOptions: {
    entry: 'src/main.tsx',
    dirStyle: 'nested',
    script: 'async',
    formatting: 'none',
    beastiesOptions: { preload: 'swap', reduceInlineStyles: false, preloadFonts: false } // font preloads are added per language in tools/postbuild.mjs,
  },
})
