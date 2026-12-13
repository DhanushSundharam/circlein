import { build } from 'vite';

// Emit normal browser assets, then compile a build-only renderer (never published).
await build();
await build({ build: { ssr: 'src/entry-prerender.jsx', outDir: '.seo-build', emptyOutDir: true, copyPublicDir: false } });
await import('./prerender.mjs');
