import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), cloudflare()],
  base: loadEnv(mode, '.', '').VITE_BASE_PATH ?? '/',
  build: { target: 'es2022', sourcemap: false },
}));
