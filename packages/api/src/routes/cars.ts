import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import prisma from '../lib/prisma';

const carSchema = z.object({
  make: z.string().min(1),
  model: z.string().min(1),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 1),
  licensePlate: z.string().optional(),
  mileage: z.number().int().min(0),
  nickname: z.string().optional(),
  color: z.string().optional(),
  apkExpiry: z.string().optional().nullable(),
});

const carsRoutes: FastifyPluginAsync = async (fastify) => {
  const auth = { onRequest: [(fastify as any).authenticate] };

  fastify.get('/cars', auth, async (request) => {
    const userId = (request.user as any).userId;
    return prisma.car.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  });

  fastify.post('/cars', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const body = carSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const { apkExpiry, ...rest } = body.data;
    const car = await prisma.car.create({
      data: {
        ...rest,
        userId,
        apkExpiry: apkExpiry ? new Date(apkExpiry) : null,
      },
    });

    if (apkExpiry) {
      await prisma.maintenanceReminder.create({
        data: {
          carId: car.id,
          type: 'APK',
          nextDueAt: new Date(apkExpiry),
        },
      });
    }

    return reply.status(201).send(car);
  });

  fastify.get('/cars/:carId', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { carId } = request.params as { carId: string };
    const car = await prisma.car.findFirst({ where: { id: carId, userId } });
    if (!car) return reply.status(404).send({ error: 'Not found' });
    return car;
  });

  fastify.put('/cars/:carId', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { carId } = request.params as { carId: string };
    const body = carSchema.partial().safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const car = await prisma.car.findFirst({ where: { id: carId, userId } });
    if (!car) return reply.status(404).send({ error: 'Not found' });

    const { apkExpiry, ...rest } = body.data;
    return prisma.car.update({
      where: { id: carId },
      data: {
        ...rest,
        ...(apkExpiry !== undefined ? { apkExpiry: apkExpiry ? new Date(apkExpiry) : null } : {}),
      },
    });
  });

  fastify.delete('/cars/:carId', auth, async (request, reply) => {
    const userId = (request.user as any).userId;
    const { carId } = request.params as { carId: string };
    const car = await prisma.car.findFirst({ where: { id: carId, userId } });
    if (!car) return reply.status(404).send({ error: 'Not found' });

    await prisma.car.delete({ where: { id: carId } });
    return reply.status(204).send();
  });
};

export default carsRoutes;
