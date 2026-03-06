import cookie from '@fastify/cookie';
import session from '@fastify/session';
import type { FastifyInstance } from 'fastify';

export async function registerSession(app: FastifyInstance) {
  await app.register(cookie);
  await app.register(session, {
    secret: process.env.SESSION_SECRET ?? 'development-session-secret-change-me',
    cookie: {
      secure: false,
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 8,
    },
    saveUninitialized: false,
  });
}
