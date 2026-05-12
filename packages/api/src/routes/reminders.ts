import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import prisma from '../lib/prisma';

const reminderSchema = z.object({
  type: z.string().min(1),
  intervalKm: z.number().int().positive().optional(),
  intervalDays: z.number().int().positive().optional(),
}).refine((d) => d.intervalKm || d.intervalDays, {
  message: 'At least one of intervalKm or intervalDays is required',
});

const remindersRoutes: FastifyPluginAsync = async (fastify) => {
  const auth = { onRequest: [(fastify as any).authenticate] };

  fastify.get('/cars/:carId/reminders', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { carId } = request.params as { carId: string };

    const car = await prisma.car.findFirst({ where: { id: carId, userId } });
    if (!car) return reply.status(404).send({ error: 'Not found' });

    return prisma.maintenanceReminder.findMany({ where: { carId }, orderBy: { type: 'asc' } });
  });

  fastify.post('/cars/:carId/reminders', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { carId } = request.params as { carId: string };
    const body = reminderSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const car = await prisma.car.findFirst({ where: { id: carId, userId } });
    if (!car) return reply.status(404).send({ error: 'Not found' });

    return reply.status(201).send(
      await prisma.maintenanceReminder.create({ data: { ...body.data, carId } }),
    );
  });

  fastify.put('/reminders/:reminderId', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { reminderId } = request.params as { reminderId: string };
    const body = reminderSchema.partial().safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const reminder = await prisma.maintenanceReminder.findFirst({
      where: { id: reminderId, car: { userId } },
    });
    if (!reminder) return reply.status(404).send({ error: 'Not found' });

    return prisma.maintenanceReminder.update({ where: { id: reminderId }, data: body.data });
  });

  fastify.delete('/reminders/:reminderId', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { reminderId } = request.params as { reminderId: string };

    const reminder = await prisma.maintenanceReminder.findFirst({
      where: { id: reminderId, car: { userId } },
    });
    if (!reminder) return reply.status(404).send({ error: 'Not found' });

    await prisma.maintenanceReminder.delete({ where: { id: reminderId } });
    return reply.status(204).send();
  });
};

export default remindersRoutes;
