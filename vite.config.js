import { defineConfig } from 'vite';

// Keep the config tiny on purpose: Vite already does the right thing for a
// vanilla JS + Three.js app. `base: './'` makes the production build work no
// matter what sub-folder you deploy it to (Netlify, GitHub Pages, Cloud Run...).
export default defineConfig({
  base: './',
  server: {
    open: true,
    port: 5173
  }
});
