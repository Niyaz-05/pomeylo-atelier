/// <reference types="vitest/config" />
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/** Which lesson to run or build: `npm run dev -- heart`. Each lesson becomes its own website. */
const lesson = process.env.LESSON ?? 'leaf';
const folder = resolve(import.meta.dirname, 'lessons', lesson);
if (!existsSync(folder)) throw new Error(`no lesson called "${lesson}"`);
const meta = JSON.parse(readFileSync(resolve(folder, 'meta.json'), 'utf8')) as { title: string; description: string };
const port = Number(process.env.PORT ?? 5204);

export default defineConfig({
  plugins: [
    react(),
    { name: 'lesson-meta', transformIndexHtml: (html) => html.replaceAll('%TITLE%', meta.title).replaceAll('%DESCRIPTION%', meta.description) },
  ],
  resolve: { alias: { '@lesson': resolve(folder, 'lesson.tsx'), '@content': resolve(folder, 'content.ts') } },
  publicDir: resolve(folder, 'public'),
  cacheDir: `node_modules/.vite-${lesson}`,
  server: { port, strictPort: true },
  preview: { port, strictPort: true },
  build: {
    outDir: `dist/${lesson}`, chunkSizeWarningLimit: 1400,
    // credits.html is a second, plain page beside the lesson.
    rollupOptions: { input: { main: resolve(import.meta.dirname, 'index.html'), credits: resolve(import.meta.dirname, 'credits.html') } },
  },
  test: {
    include: ['lessons/**/*.test.ts', 'tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
