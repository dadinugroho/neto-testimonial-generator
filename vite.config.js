import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

// Relative base so the build works when served from a GitHub Pages
// project subpath (https://<user>.github.io/<repo>/) without hardcoding
// the repo name here.
export default defineConfig({
  plugins: [svelte()],
  base: './',
})
