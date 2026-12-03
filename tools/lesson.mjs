/**
 * Runs one lesson:  node tools/lesson.mjs <dev|build|preview|e2e> [lesson|all] [port]
 * (npm run dev -- heart 5206)
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readdirSync } from 'node:fs';

const [command, name = 'leaf', port] = process.argv.slice(2);
const all = readdirSync('lessons').filter((d) => existsSync(`lessons/${d}/lesson.tsx`));
const lessons = name === 'all' ? all : [name];
const run = (line, lesson) => {
  const env = { ...process.env, LESSON: lesson, ...(port ? { PORT: port } : command === 'e2e' || command === 'preview' ? { PORT: '5205' } : {}) };
  const result = spawnSync(line, { stdio: 'inherit', shell: true, env });
  if (result.status) process.exit(result.status);
};

for (const lesson of lessons) {
  if (!all.includes(lesson)) { console.error(`no lesson called "${lesson}". Lessons: ${all.join(', ')}`); process.exit(1); }
  if (command === 'dev') run('npx vite', lesson);
  else if (command === 'preview') run('npx vite preview', lesson);
  else if (command === 'build') { run('npx vite build', lesson); copyFileSync('vercel.json', `dist/${lesson}/vercel.json`); }
  else if (command === 'e2e') { run('npx vite build', lesson); run('npx playwright test', lesson); }
  else { console.error('command must be dev, build, preview or e2e'); process.exit(1); }
}
