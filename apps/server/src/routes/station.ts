import type { FastifyPluginAsync } from 'fastify';
import { heartbeatUpdateSchema, updatePlayoutStateSchema, updateStationSettingsSchema, warningActionSchema } from '@tinystationrunner/shared';
import { getPlayoutState, getStationSettings, getStationStatus, listActiveWarnings, listHeartbeats, updateHeartbeat, updatePlayoutState, updateStationSettings, updateWarningState } from '../services/stationService.js';

export const stationRoutes: FastifyPluginAsync = async (app) => {
  app.get('/station/status', async () => getStationStatus());

  app.get('/station/settings', async (request, reply) => {
    if (!request.session.user) {
      return reply.code(401).send({ message: 'Not authenticated.' });
    }

    return getStationSettings();
  });

  app.put('/station/settings', async (request, reply) => {
    if (!request.session.user) {
      return reply.code(401).send({ message: 'Not authenticated.' });
    }

    if (request.session.user.role !== 'admin') {
      return reply.code(403).send({ message: 'Admin role required.' });
    }

    const payload = updateStationSettingsSchema.parse(request.body ?? {});
    return updateStationSettings(payload);
  });

  app.get('/station/playout-state', async (request, reply) => {
    if (!request.session.user) {
      return reply.code(401).send({ message: 'Not authenticated.' });
    }

    return getPlayoutState();
  });

  app.put('/station/playout-state', async (request, reply) => {
    if (!request.session.user) {
      return reply.code(401).send({ message: 'Not authenticated.' });
    }

    if (request.session.user.role !== 'admin') {
      return reply.code(403).send({ message: 'Admin role required.' });
    }

    const payload = updatePlayoutStateSchema.parse(request.body ?? {});
    return updatePlayoutState(payload);
  });

  app.get('/warnings/active', async () => {
    const items = await listActiveWarnings();

    return {
      items,
    };
  });

  app.get('/heartbeats', async () => {
    return {
      items: await listHeartbeats(),
    };
  });

  app.put('/heartbeats/:component', async (request, reply) => {
    if (!request.session.user) {
      return reply.code(401).send({ message: 'Not authenticated.' });
    }

    if (request.session.user.role !== 'admin') {
      return reply.code(403).send({ message: 'Admin role required.' });
    }

    const params = request.params as { component?: string };
    const component = params.component;

    if (!component) {
      return reply.code(400).send({ message: 'Heartbeat component is required.' });
    }

    const payload = heartbeatUpdateSchema.parse(request.body ?? {});
    return updateHeartbeat(component, payload);
  });

  app.patch('/warnings/:id', async (request, reply) => {
    if (!request.session.user) {
      return reply.code(401).send({ message: 'Not authenticated.' });
    }

    if (request.session.user.role !== 'admin') {
      return reply.code(403).send({ message: 'Admin role required.' });
    }

    const params = request.params as { id?: string };
    const warningId = params.id;

    if (!warningId) {
      return reply.code(400).send({ message: 'Warning id is required.' });
    }

    const payload = warningActionSchema.parse(request.body ?? {});
    const updated = await updateWarningState(warningId, payload);

    if (!updated) {
      return reply.code(404).send({ message: 'Warning not found.' });
    }

    return updated;
  });
};
