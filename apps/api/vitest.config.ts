import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      DATABASE_URL: 'file:./test.db',
    },
    // Une seule base SQLite partagée par les tests : on évite l'exécution parallèle
    // des fichiers de test pour ne pas se heurter à des verrous SQLite concurrents.
    fileParallelism: false,
    globalSetup: './vitest.global-setup.ts',
  },
});
