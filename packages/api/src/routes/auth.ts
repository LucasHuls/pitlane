import { FastifyPluginAsync } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '../lib/prisma';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const authRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/auth/register', async (request, reply) => {
    const body = registerSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const exists = await prisma.user.findUnique({ where: { email: body.data.email } });
    if (exists) return reply.status(409).send({ error: 'Email already in use' });

    const passwordHash = await bcrypt.hash(body.data.password, 12);
    const user = await prisma.user.create({
      data: { email: body.data.email, passwordHash },
      select: { id: true, email: true, createdAt: true },
    });

    const token = fastify.jwt.sign({ userId: user.id });
    return reply
      .setCookie('token', token, { httpOnly: true, sameSite: 'strict', path: '/' })
      .send(user);
  });

  fastify.post('/auth/login', async (request, reply) => {
    const body = loginSchema.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: body.error.flatten() });

    const user = await prisma.user.findUnique({ where: { email: body.data.email } });
    if (!user) return reply.status(401).send({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(body.data.password, user.passwordHash);
    if (!valid) return reply.status(401).send({ error: 'Invalid credentials' });

    const token = fastify.jwt.sign({ userId: user.id });
    return reply
      .setCookie('token', token, { httpOnly: true, sameSite: 'strict', path: '/' })
      .send({ id: user.id, email: user.email, createdAt: user.createdAt });
  });

  fastify.post('/auth/logout', async (_request, reply) => {
    return reply.clearCookie('token', { path: '/' }).send({ ok: true });
  });

  fastify.get(
    '/auth/me',
    { onRequest: [(fastify as any).authenticate] },
    async (request, reply) => {
      const user = await prisma.user.findUnique({
        where: { id: (request.user as any).userId },
        select: { id: true, email: true, createdAt: true },
      });
      if (!user) return reply.status(404).send({ error: 'Not found' });
      return user;
    },
  );
};

export default authRoutes;
