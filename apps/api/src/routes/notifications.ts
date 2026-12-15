import type { FastifyInstance } from 'fastify';
import {
  computeNotifications,
  markNotificationsReadSchema,
  MEAL_TYPES,
  notificationDateRange,
  notificationsQuerySchema,
} from 'shared';
import { prisma } from '../lib/prisma.js';
import { sendValidationError } from '../lib/validation.js';

/** Les clés lues portent sur un jour ou une semaine : au-delà, elles ne servent plus. */
const READ_RETENTION_DAYS = 60;

export async function notificationRoutes(app: FastifyInstance) {
  app.get('/api/notifications', async (request, reply) => {
    const parsed = notificationsQuerySchema.safeParse(request.query);
    if (!parsed.success) return sendValidationError(reply, parsed.error);
    const { today } = parsed.data;

    const user = await prisma.user.findUniqueOrThrow({
      where: { id: request.userId },
      select: { weekStartsOn: true, hiddenMealTypes: true, disabledNotifications: true },
    });

    const meals = await prisma.plannedMeal.findMany({
      where: {
        userId: request.userId,
        date: { in: notificationDateRange(today, user.weekStartsOn) },
        mealType: { notIn: user.hiddenMealTypes },
      },
      select: { date: true, mealType: true, recipe: { select: { name: true } } },
      orderBy: { createdAt: 'asc' },
    });

    const notifications = computeNotifications({
      today,
      weekStartsOn: user.weekStartsOn,
      visibleMealTypes: MEAL_TYPES.filter((type) => !user.hiddenMealTypes.includes(type)),
      disabledTypes: user.disabledNotifications,
      meals: meals.map((meal) => ({ date: meal.date, mealType: meal.mealType, recipeName: meal.recipe.name })),
    });

    await prisma.notificationRead.deleteMany({
      where: {
        userId: request.userId,
        readAt: { lt: new Date(Date.now() - READ_RETENTION_DAYS * 24 * 60 * 60 * 1000) },
      },
    });
    const reads = await prisma.notificationRead.findMany({
      where: { userId: request.userId, key: { in: notifications.map((n) => n.key) } },
      select: { key: true },
    });
    const readKeys = new Set(reads.map((read) => read.key));

    return notifications.map((notification) => ({
      ...notification,
      read: readKeys.has(notification.key),
    }));
  });

  app.post('/api/notifications/read', async (request, reply) => {
    const parsed = markNotificationsReadSchema.safeParse(request.body);
    if (!parsed.success) return sendValidationError(reply, parsed.error);

    await prisma.notificationRead.createMany({
      data: [...new Set(parsed.data.keys)].map((key) => ({ userId: request.userId, key })),
      skipDuplicates: true,
    });
    return reply.status(204).send();
  });
}
