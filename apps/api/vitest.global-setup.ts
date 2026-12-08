import { execSync } from 'node:child_process';

export default function setup() {
  execSync('pnpm exec prisma migrate deploy', {
    cwd: new URL('.', import.meta.url).pathname,
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'inherit',
  });
}
