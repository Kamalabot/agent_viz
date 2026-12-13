import { defineConfig } from 'vite';

/**
 * Vite configuration for AgentViz.
 *
 * Why `base: './'`?
 * GitHub Pages hosts repositories under a subpath like `https://<user>.github.io/<repo>/`.
 * Using a relative base `./` guarantees that all bundled JS, CSS, and `public/traces/*.json`
 * requests resolve cleanly both on `http://localhost:5173/` and on GitHub Pages subpaths.
 */
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: true,
    target: 'es2022'
  },
  server: {
    port: 5173,
    open: false
  }
});
