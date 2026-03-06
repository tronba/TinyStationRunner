import type { FastifyPluginAsync } from 'fastify';
import { getStationStatus } from '../services/mockStationService.js';

export const stationRoutes: FastifyPluginAsync = async (app) => {
  app.get('/station/status', async () => getStationStatus());

  app.get('/warnings/active', async () => {
    return {
      items: getStationStatus().activeWarnings,
    };
  });
};
