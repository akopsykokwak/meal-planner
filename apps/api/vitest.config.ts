import { defineConfig } from 'vitest/config';

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://miam:miam@localhost:5432/miam_test';

export default defineConfig({
  test: {
    env: {
      DATABASE_URL: TEST_DATABASE_URL,
    },
    // Une seule base de test partagée : on évite l'exécution parallèle des fichiers de
    // test pour que les remises à zéro de la base ne se chevauchent pas.
    fileParallelism: false,
    globalSetup: './vitest.global-setup.ts',
  },
});
