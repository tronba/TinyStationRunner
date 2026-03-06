import 'dotenv/config';
import cors from '@fastify/cors';
import Fastify from 'fastify';
import { authRoutes } from './routes/auth.js';
import { healthRoutes } from './routes/health.js';
import { stationRoutes } from './routes/station.js';
import { registerSession } from './plugins/session.js';

declare module 'fastify' {
  interface Session {
    user?: {
      id: string;
      username: string;
      role: 'admin' | 'scheduler' | 'engineer' | 'viewer';
    };
  }
}

const app = Fastify({
  logger: true,
});

await app.register(cors, {
  origin: true,
  credentials: true,
});

await registerSession(app);
await app.register(healthRoutes, { prefix: '/api' });
await app.register(authRoutes, { prefix: '/api' });
await app.register(stationRoutes, { prefix: '/api' });

app.get('/', async () => ({
  name: 'TinyStationRunner API',
  docs: '/api/health',
}));

const port = Number(process.env.PORT ?? 4000);

try {
  await app.listen({
    port,
    host: '0.0.0.0',
  });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
