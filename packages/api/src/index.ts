import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import cors from '@fastify/cors';
import authPlugin from './plugins/auth';
import authRoutes from './routes/auth';
import carsRoutes from './routes/cars';
import logsRoutes from './routes/logs';
import remindersRoutes from './routes/reminders';
import dashboardRoutes from './routes/dashboard';
import rdwRoutes from './routes/rdw';
import statsRoutes from './routes/stats';

const fastify = Fastify({ logger: true });

const start = async () => {
  await fastify.register(cors, {
    origin: process.env.NODE_ENV === 'development' ? 'http://localhost:5173' : false,
    credentials: true,
  });

  await fastify.register(cookie);

  await fastify.register(jwt, {
    secret: process.env.JWT_SECRET ?? 'dev_secret_change_me',
    cookie: { cookieName: 'token', signed: false },
  });

  await fastify.register(authPlugin);

  await fastify.register(authRoutes, { prefix: '/api' });
  await fastify.register(carsRoutes, { prefix: '/api' });
  await fastify.register(logsRoutes, { prefix: '/api' });
  await fastify.register(remindersRoutes, { prefix: '/api' });
  await fastify.register(dashboardRoutes, { prefix: '/api' });
  await fastify.register(rdwRoutes, { prefix: '/api' });
  await fastify.register(statsRoutes, { prefix: '/api' });

  fastify.get('/health', async () => ({ ok: true }));

  const port = parseInt(process.env.PORT ?? '3001');
  await fastify.listen({ port, host: '0.0.0.0' });
};

start().catch((err) => {
  fastify.log.error(err);
  process.exit(1);
});
