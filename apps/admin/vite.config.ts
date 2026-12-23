import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * The admin is its own Vercel project (root directory apps/admin, settings in
 * apps/admin/vercel.json) and is served at the root of its own address, so the
 * base is "/" and the build goes to dist.
 */
export default defineConfig({
  base: '/',
  build: { outDir: 'dist', emptyOutDir: true },
  plugins: [tailwindcss(), react()],
});
