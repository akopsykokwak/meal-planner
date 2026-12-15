import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.js';
import { prisma } from '../lib/prisma.js';
import {
  type AuthenticatedInject,
  createAuthenticatedUser,
  resetDb,
  validRecipePayload,
} from '../test/helpers.js';

// Jeudi : les trois types de notification peuvent apparaître (semaine au lundi).
const THURSDAY = '2026-12-17';

type NotificationBody = { key: string; type: string; message: string; read: boolean };

describe('notification routes', () => {
  let app: FastifyInstance;
  let inject: AuthenticatedInject;
  let recipeId: string;

  beforeEach(async () => {
    await resetDb();
    app = await buildApp();
    ({ inject } = await createAuthenticatedUser(app));
    const res = await inject({
      method: 'POST',
      url: '/api/recipes',
      payload: validRecipePayload({ name: 'Omelette', mealType: 'LUNCH' }),
    });
    recipeId = JSON.parse(res.body).id;
  });

  afterEach(async () => {
    await app.close();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  async function list(today = THURSDAY): Promise<NotificationBody[]> {
    const res = await inject({ method: 'GET', url: `/api/notifications?today=${today}` });
    expect(res.statusCode).toBe(200);
    return JSON.parse(res.body);
  }

  async function plan(date: string, mealType: string) {
    await inject({ method: 'POST', url: '/api/planning', payload: { date, mealType, recipeId } });
  }

  it('rejects a missing or invalid date', async () => {
    expect((await inject({ method: 'GET', url: '/api/notifications' })).statusCode).toBe(400);
    expect((await inject({ method: 'GET', url: '/api/notifications?today=2026-02-30' })).statusCode).toBe(400);
  });

  it('computes notifications from the planning, unread by default', async () => {
    await plan(THURSDAY, 'LUNCH');
    const notifications = await list();
    expect(notifications.map((n) => n.type)).toEqual(['TODAY_MEALS', 'EMPTY_SLOTS', 'PLAN_NEXT_WEEK']);
    expect(notifications[0]).toMatchObject({ message: 'Déjeuner : Omelette', read: false });
    expect(notifications.every((n) => !n.read)).toBe(true);
  });

  it('marks notifications as read, idempotently', async () => {
    const [first] = await list();
    const payload = { keys: [first!.key, first!.key] };
    expect((await inject({ method: 'POST', url: '/api/notifications/read', payload })).statusCode).toBe(204);
    expect((await inject({ method: 'POST', url: '/api/notifications/read', payload })).statusCode).toBe(204);

    const notifications = await list();
    expect(notifications.find((n) => n.key === first!.key)?.read).toBe(true);
    expect(notifications.filter((n) => n.read)).toHaveLength(1);
  });

  it('rejects an empty read payload', async () => {
    const res = await inject({ method: 'POST', url: '/api/notifications/read', payload: { keys: [] } });
    expect(res.statusCode).toBe(400);
  });

  it('respects disabled notifications and hidden meal types', async () => {
    await plan(THURSDAY, 'SNACK');
    const res = await inject({
      method: 'PATCH',
      url: '/api/profile',
      payload: { disabledNotifications: ['PLAN_NEXT_WEEK'], hiddenMealTypes: ['SNACK'] },
    });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body).disabledNotifications).toEqual(['PLAN_NEXT_WEEK']);

    expect((await list()).map((n) => n.type)).toEqual(['EMPTY_SLOTS']);
  });

  it("keeps read state per user", async () => {
    const [first] = await list();
    await inject({ method: 'POST', url: '/api/notifications/read', payload: { keys: [first!.key] } });

    const other = await createAuthenticatedUser(app, 'autre@example.com');
    const res = await other.inject({ method: 'GET', url: `/api/notifications?today=${THURSDAY}` });
    const notifications: NotificationBody[] = JSON.parse(res.body);
    expect(notifications.find((n) => n.key === first!.key)?.read).toBe(false);
  });

  it('requires authentication', async () => {
    const res = await app.inject({ method: 'GET', url: `/api/notifications?today=${THURSDAY}` });
    expect(res.statusCode).toBe(401);
  });
});
