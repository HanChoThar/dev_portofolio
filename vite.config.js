import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { renderPage } from './src/render/index.js';

export default defineConfig({
  plugins: [
    tailwindcss(),
    {
      name: 'render-portfolio-html',
      transformIndexHtml(html) {
        return renderPage(html);
      },
    },
  ],
  build: {
    assetsDir: '_build',
    assetsInlineLimit: 0,
  },
});
