// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],

  app: {
    pageTransition: { name: 'race', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'Formula Raceboard',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Formula Raceboard — campeonato de corrida de skate elétrico. Pistas, pilotos, recordes e telemetria.' },
        { name: 'theme-color', content: '#0b0b0e' },
        { property: 'og:image', content: '/og-image.jpg' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Titillium+Web:ital,wght@0,300;0,400;0,600;0,700;0,900;1,700;1,900&family=JetBrains+Mono:wght@400;600&display=swap',
        },
      ],
    },
  },

  runtimeConfig: {
    // Sobrescritos por variáveis de ambiente (ver .env.example):
    adminPassword: '',   // NUXT_ADMIN_PASSWORD
    sessionPassword: '', // NUXT_SESSION_PASSWORD (mín. 32 caracteres)
    blobAccess: 'public', // NUXT_BLOB_ACCESS = public | private (deve casar com o tipo do Blob store)
  },

  routeRules: {
    '/admin/**': { ssr: false, headers: { 'x-robots-tag': 'noindex, nofollow' } },
    '/api/admin/**': { headers: { 'cache-control': 'no-store' } },
  },
})
