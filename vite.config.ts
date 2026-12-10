/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    globals: false,
    css: false,
    // Tests always run in local mode, even if .env.local has Supabase keys.
    env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' },
    // The `ai` Edge Function (Deno) imports Supabase from JSR; tests load its pure helpers with a stub.
    alias: {
      'jsr:@supabase/supabase-js@2': fileURLToPath(new URL('./test/stubs/supabase-jsr.ts', import.meta.url)),
      'npm:web-push@3.6.7': fileURLToPath(new URL('./test/stubs/web-push-npm.ts', import.meta.url)),
      'npm:@anthropic-ai/sdk@^1.19.0': fileURLToPath(new URL('./test/stubs/anthropic-npm.ts', import.meta.url)),
    },
  },
})
