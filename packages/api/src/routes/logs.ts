import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { recalcReminders } from '../lib/reminders';

const logSchema = z.object({
  type: z.string().min(1),
  description: z.string().optional(),
  date: z.string().datetime(),
  mileage: z.number().int().min(0),
  cost: z.number().optional(),
  notes: z.string().optional(),
});

const logsRoutes: FastifyPluginAsync = async (fastify) => {
  const auth = { onRequest: [(fastify as any).authenticate] };

  fastify.get('/cars/:carId/logs', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { carId } = request.params as { carId: string };
    const { page = '1', limit = '20' } = request.query as { page?: string; limit?: string };

    const car = await prisma.car.findFirst({ where: { id: carId, userId } });
    if (!car) return reply.status(404).send({ error: 'Not found' });

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [logs, total] = await Promise.all([
      prisma.maintenanceLog.findMany({
        where: { carId },
        orderBy: { date: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.maintenanceLog.count({ where: { carId } }),
    ]);

    return { logs, total, page: parseInt(page), limit: parseInt(limit) };
  });

  fastify.post('/cars/:carId/logs', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { carId } = request.params as { carId: string };
    const body = logSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const car = await prisma.car.findFirst({ where: { id: carId, userId } });
    if (!car) return reply.status(404).send({ error: 'Not found' });

    const log = await prisma.maintenanceLog.create({
      data: { ...body.data, date: new Date(body.data.date), carId },
    });

    await recalcReminders(carId, body.data.type, new Date(body.data.date), body.data.mileage);

    if (body.data.mileage > car.mileage) {
      await prisma.car.update({ where: { id: carId }, data: { mileage: body.data.mileage } });
    }

    return reply.status(201).send(log);
  });

  fastify.get('/logs/:logId', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { logId } = request.params as { logId: string };
    const log = await prisma.maintenanceLog.findFirst({
      where: { id: logId, car: { userId } },
    });
    if (!log) return reply.status(404).send({ error: 'Not found' });
    return log;
  });

  fastify.put('/logs/:logId', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { logId } = request.params as { logId: string };
    const body = logSchema.partial().safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const log = await prisma.maintenanceLog.findFirst({
      where: { id: logId, car: { userId } },
    });
    if (!log) return reply.status(404).send({ error: 'Not found' });

    const data = { ...body.data, ...(body.data.date ? { date: new Date(body.data.date) } : {}) };
    return prisma.maintenanceLog.update({ where: { id: logId }, data });
  });

  fastify.delete('/logs/:logId', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { logId } = request.params as { logId: string };
    const log = await prisma.maintenanceLog.findFirst({
      where: { id: logId, car: { userId } },
    });
    if (!log) return reply.status(404).send({ error: 'Not found' });

    await prisma.maintenanceLog.delete({ where: { id: logId } });
    return reply.status(204).send();
  });
};

export default logsRoutes;
