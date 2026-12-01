import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  plugins: [],
  envDir: './',
  envPrefix: 'PAYPAL',

  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
    },
  },

  resolve: {
    alias: {
      'three/addons': resolve(__dirname, 'node_modules/three/examples/jsm'),
    },
  },

  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'public/index.html'),
        hebrew: resolve(__dirname, 'public/he/index.html'),
        hebrewLegacy: resolve(__dirname, 'public/index-he.html'),
        showcases: resolve(__dirname, 'public/showcases.html'),
        showcasesHe: resolve(__dirname, 'public/he/showcases.html'),
        showcaseDrFallon: resolve(__dirname, 'public/showcase-dr-anat-fallon.html'),
        showcaseDrFallonHe: resolve(__dirname, 'public/he/showcase-dr-anat-fallon.html'),
        plans: resolve(__dirname, 'public/plans.html'),
        plansHe: resolve(__dirname, 'public/he/plans.html'),
        payment: resolve(__dirname, 'public/payment.html'),
        paymentHe: resolve(__dirname, 'public/he/payment.html'),
        docs: resolve(__dirname, 'public/docs.html'),
        sdk: resolve(__dirname, 'public/sdk.html'),
        playground: resolve(__dirname, 'public/automation-playground.html'),
      },
    },
  },
})
