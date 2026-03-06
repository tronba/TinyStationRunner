import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { authenticateUser } from '../services/stationService.js';

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post('/auth/login', async (request, reply) => {
    const payload = loginSchema.parse(request.body ?? {});
    const user = await authenticateUser(payload.username, payload.password);

    if (!user) {
      return reply.code(401).send({
        message: 'Invalid username or password.',
      });
    }

    request.session.user = user;

    return {
      user,
      sessionId: request.session.sessionId,
    };
  });

  app.post('/auth/logout', async (request, reply) => {
    await request.session.destroy();
    return reply.code(204).send();
  });

  app.get('/auth/me', async (request, reply) => {
    if (!request.session.user) {
      return reply.code(401).send({ message: 'Not authenticated.' });
    }

    return {
      user: request.session.user,
    };
  });
};
