import { execSync } from 'node:child_process';
import { TEST_DATABASE_URL } from './vitest.config.js';

export default function setup() {
  execSync('pnpm exec prisma migrate deploy', {
    cwd: new URL('.', import.meta.url).pathname,
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: 'inherit',
  });
}
