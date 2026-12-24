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
        showcaseChicStays: resolve(__dirname, 'public/showcase-chic-stays-command-center.html'),
        showcaseChicStaysHe: resolve(__dirname, 'public/he/showcase-chic-stays-command-center.html'),
        showcaseDrFallon: resolve(__dirname, 'public/showcase-dr-anat-fallon.html'),
        showcaseDrFallonHe: resolve(__dirname, 'public/he/showcase-dr-anat-fallon.html'),
        showcaseDreamCoach: resolve(__dirname, 'public/showcase-dreamcoach.html'),
        showcaseDreamCoachHe: resolve(__dirname, 'public/he/showcase-dreamcoach.html'),
        plans: resolve(__dirname, 'public/plans.html'),
        plansHe: resolve(__dirname, 'public/he/plans.html'),
        payment: resolve(__dirname, 'public/payment.html'),
        paymentHe: resolve(__dirname, 'public/he/payment.html'),
        docs: resolve(__dirname, 'public/docs.html'),
        sdk: resolve(__dirname, 'public/sdk.html'),
        playground: resolve(__dirname, 'public/automation-playground.html'),
        landingPageAds: resolve(__dirname, 'public/landing-page-ads.html'),
        landingPageAdsHe: resolve(__dirname, 'public/he/landing-page-ads.html'),
        aboutMe: resolve(__dirname, 'public/about-me.html'),
        aboutMeHe: resolve(__dirname, 'public/he/about-me.html'),
        svcAi: resolve(__dirname, 'public/services/ai-powered-systems.html'),
        svcApi: resolve(__dirname, 'public/services/api-integration.html'),
        svcProc: resolve(__dirname, 'public/services/process-automation.html'),
        svcDoc: resolve(__dirname, 'public/services/document-generation.html'),
        svcBi: resolve(__dirname, 'public/services/data-dashboards.html'),
        svcWeb: resolve(__dirname, 'public/services/web-development.html'),
        svcAiHe: resolve(__dirname, 'public/he/services/ai-powered-systems.html'),
        svcApiHe: resolve(__dirname, 'public/he/services/api-integration.html'),
        svcProcHe: resolve(__dirname, 'public/he/services/process-automation.html'),
        svcDocHe: resolve(__dirname, 'public/he/services/document-generation.html'),
        svcBiHe: resolve(__dirname, 'public/he/services/data-dashboards.html'),
        svcWebHe: resolve(__dirname, 'public/he/services/web-development.html'),
      },
    },
  },
})
