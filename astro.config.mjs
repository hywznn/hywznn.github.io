import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://hywznn.github.io',
  trailingSlash: 'always',
  redirects: {
    '/posts/category-layout/': '/posts/fall-detection-threshold/',
    '/notes/sensor-data-split/': '/posts/fall-detection-threshold/',
    '/posts/reading-sensor-features/': '/posts/fall-detection-threshold/',
    '/notes/naming-topics/': '/portfolio/#bertopic',
  },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
