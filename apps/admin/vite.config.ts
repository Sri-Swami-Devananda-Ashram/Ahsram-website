import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * The admin is served under /admin on the same Vercel project as the public site
 * (see the root vercel.json). Vercel forwards the full path (/admin/...) to the
 * admin service, so the build is written to dist/admin to match those URLs.
 */
export default defineConfig({
  base: '/admin/',
  build: { outDir: 'dist/admin', emptyOutDir: true },
  plugins: [tailwindcss(), react()],
});
