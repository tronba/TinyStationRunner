import { PrismaClient, UserRole, WarningSeverity, WarningState } from '@prisma/client';
import { createPasswordHash } from '../src/lib/password.js';

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = createPasswordHash('admin');

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
    create: {
      username: 'admin',
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
  });

  const existingSettings = await prisma.stationSettings.findFirst();

  if (!existingSettings) {
    await prisma.stationSettings.create({
      data: {
        stationName: 'TinyStationRunner',
        timezone: 'UTC',
        outputMode: 'offline',
        viewerUrl: '/watch',
        previewUrl: '/watch?embed=1',
      },
    });
  }

  const warningCode = 'PREVIEW_PLACEHOLDER';
  const existingWarning = await prisma.systemWarning.findFirst({
    where: { code: warningCode },
  });

  if (!existingWarning) {
    await prisma.systemWarning.create({
      data: {
        code: warningCode,
        source: 'web-preview',
        severity: WarningSeverity.INFO,
        state: WarningState.OPEN,
        message: 'Live preview is currently a placeholder until the playout pipeline is wired up.',
      },
    });
  } else {
    await prisma.systemWarning.update({
      where: { id: existingWarning.id },
      data: {
        source: 'web-preview',
        severity: WarningSeverity.INFO,
        state: WarningState.OPEN,
        message: 'Live preview is currently a placeholder until the playout pipeline is wired up.',
      },
    });
  }

  const heartbeatRows = [
    {
      component: 'api',
      status: 'healthy',
      detail: 'Fastify server responding normally.',
    },
    {
      component: 'scheduler',
      status: 'degraded',
      detail: 'Scheduler worker not implemented yet in Phase 0 scaffold.',
    },
    {
      component: 'playout',
      status: 'degraded',
      detail: 'Playout engine adapter not connected yet.',
    },
  ];

  for (const heartbeat of heartbeatRows) {
    const existingHeartbeat = await prisma.heartbeat.findFirst({
      where: { component: heartbeat.component },
      orderBy: { checkedAt: 'desc' },
    });

    if (!existingHeartbeat) {
      await prisma.heartbeat.create({
        data: heartbeat,
      });
    }
  }

  const existingPlayoutState = await prisma.playoutState.findFirst({
    orderBy: { updatedAt: 'desc' },
  });

  if (!existingPlayoutState) {
    await prisma.playoutState.create({
      data: {
        currentItem: 'Phase 0 placeholder loop',
        nextItem: 'Live preview placeholder',
        isLive: false,
      },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });