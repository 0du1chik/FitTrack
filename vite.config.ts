import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { contentSecurityPolicy } from './csp-plugin.js';
import { htmlPartials } from './html-partials.js';

export default defineConfig({
  base: '/FitTrack/',
  plugins: [
    htmlPartials(resolve(import.meta.dirname, 'partials')),
    contentSecurityPolicy('http://localhost:3000'),
  ],
  build: {
    rolldownOptions: {
      input: {
        main: 'index.html',
        details: 'details.html',
        about: 'about.html',
        admin: 'admin.html',
        adminEdit: 'admin-edit.html',
        notFound: '404.html',
      },
    },
  },
  test: {
    environment: 'jsdom',
  },
});
