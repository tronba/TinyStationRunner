import { WarningState, WarningSeverity } from '@prisma/client';
import type { Heartbeat, HeartbeatUpdate, PlayoutState, StationSettings, StationStatus, SystemWarning, UpdatePlayoutState, UpdateStationSettings, UserRole, WarningAction } from '@tinystationrunner/shared';
import { prisma } from '../lib/prisma.js';
import { verifyPassword } from '../lib/password.js';

export interface SessionUser {
  id: string;
  username: string;
  role: UserRole;
}

function mapUserRole(role: string): UserRole {
  return role.toLowerCase() as UserRole;
}

function mapWarningSeverity(severity: WarningSeverity): SystemWarning['severity'] {
  return severity.toLowerCase() as SystemWarning['severity'];
}

function mapWarningState(state: WarningState): SystemWarning['state'] {
  return state.toLowerCase() as SystemWarning['state'];
}

function defaultHeartbeats(): Heartbeat[] {
  return [
    {
      component: 'api',
      status: 'healthy',
      checkedAt: new Date().toISOString(),
      detail: 'Fastify server responding normally.',
    },
    {
      component: 'scheduler',
      status: 'degraded',
      checkedAt: new Date().toISOString(),
      detail: 'Scheduler worker not implemented yet in Phase 0 scaffold.',
    },
    {
      component: 'playout',
      status: 'degraded',
      checkedAt: new Date().toISOString(),
      detail: 'Playout engine adapter not connected yet.',
    },
  ];
}

const coreHeartbeatDefaults: Array<Pick<Heartbeat, 'component' | 'status' | 'detail'>> = [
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

async function upsertHeartbeatRecord(input: Pick<Heartbeat, 'component' | 'status' | 'detail'>) {
  const existing = await prisma.heartbeat.findFirst({
    where: { component: input.component },
    orderBy: { checkedAt: 'desc' },
  });

  if (existing) {
    return prisma.heartbeat.update({
      where: { id: existing.id },
      data: {
        status: input.status,
        detail: input.detail,
        checkedAt: new Date(),
      },
    });
  }

  return prisma.heartbeat.create({
    data: {
      component: input.component,
      status: input.status,
      detail: input.detail,
      checkedAt: new Date(),
    },
  });
}

export async function syncCoreHeartbeats() {
  await Promise.all(coreHeartbeatDefaults.map(async (heartbeat) => {
    if (heartbeat.component === 'api') {
      await upsertHeartbeatRecord(heartbeat);
      return;
    }

    const existing = await prisma.heartbeat.findFirst({
      where: { component: heartbeat.component },
      orderBy: { checkedAt: 'desc' },
    });

    if (!existing) {
      await prisma.heartbeat.create({
        data: {
          component: heartbeat.component,
          status: heartbeat.status,
          detail: heartbeat.detail,
          checkedAt: new Date(),
        },
      });
    }
  }));
}

export async function authenticateUser(username: string, password: string): Promise<SessionUser | null> {
  const user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return null;
  }

  return {
    id: user.id,
    username: user.username,
    role: mapUserRole(user.role),
  };
}

export async function getStationStatus(): Promise<StationStatus> {
  await syncCoreHeartbeats();

  const [settings, warnings, heartbeats, playoutState] = await Promise.all([
    prisma.stationSettings.findFirst({
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.systemWarning.findMany({
      where: {
        state: {
          in: [WarningState.OPEN, WarningState.ACKNOWLEDGED],
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.heartbeat.findMany({
      orderBy: [{ checkedAt: 'desc' }, { component: 'asc' }],
    }),
    prisma.playoutState.findFirst({
      orderBy: { updatedAt: 'desc' },
    }),
  ]);

  const activeWarnings: SystemWarning[] = warnings.map((warning) => ({
    id: warning.id,
    code: warning.code,
    severity: mapWarningSeverity(warning.severity),
    state: mapWarningState(warning.state),
    message: warning.message,
    source: warning.source,
    createdAt: warning.createdAt.toISOString(),
    updatedAt: warning.updatedAt.toISOString(),
  }));

  const mappedHeartbeats: Heartbeat[] = (heartbeats.length > 0 ? heartbeats : defaultHeartbeats()).map((heartbeat) => ({
    component: heartbeat.component,
    status: heartbeat.status as Heartbeat['status'],
    checkedAt: typeof heartbeat.checkedAt === 'string' ? heartbeat.checkedAt : heartbeat.checkedAt.toISOString(),
    detail: heartbeat.detail ?? undefined,
  }));

  return {
    stationName: settings?.stationName ?? 'TinyStationRunner',
    timezone: settings?.timezone ?? 'UTC',
    currentItem: playoutState?.currentItem ?? 'Phase 0 placeholder loop',
    nextItem: playoutState?.nextItem ?? 'Live preview placeholder',
    output: {
      mode: (settings?.outputMode as StationStatus['output']['mode'] | undefined) ?? 'offline',
      viewerUrl: settings?.viewerUrl ?? '/watch',
      previewUrl: settings?.previewUrl ?? '/watch?embed=1',
      isLive: playoutState?.isLive ?? false,
    },
    activeWarnings,
    heartbeats: mappedHeartbeats,
  };
}

export async function getPlayoutState(): Promise<PlayoutState> {
  const state = await prisma.playoutState.findFirst({
    orderBy: { updatedAt: 'desc' },
  });

  return {
    currentItem: state?.currentItem ?? 'Phase 0 placeholder loop',
    nextItem: state?.nextItem ?? 'Live preview placeholder',
    isLive: state?.isLive ?? false,
    updatedAt: state?.updatedAt.toISOString() ?? new Date().toISOString(),
  };
}

export async function updatePlayoutState(input: UpdatePlayoutState): Promise<PlayoutState> {
  const existing = await prisma.playoutState.findFirst({
    orderBy: { updatedAt: 'desc' },
  });

  if (existing) {
    const updated = await prisma.playoutState.update({
      where: { id: existing.id },
      data: {
        currentItem: input.currentItem,
        nextItem: input.nextItem,
        isLive: input.isLive,
      },
    });

    return {
      currentItem: updated.currentItem,
      nextItem: updated.nextItem,
      isLive: updated.isLive,
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  const created = await prisma.playoutState.create({
    data: {
      currentItem: input.currentItem,
      nextItem: input.nextItem,
      isLive: input.isLive,
    },
  });

  return {
    currentItem: created.currentItem,
    nextItem: created.nextItem,
    isLive: created.isLive,
    updatedAt: created.updatedAt.toISOString(),
  };
}

export async function getStationSettings(): Promise<StationSettings> {
  const settings = await prisma.stationSettings.findFirst({
    orderBy: { updatedAt: 'desc' },
  });

  return {
    stationName: settings?.stationName ?? 'TinyStationRunner',
    timezone: settings?.timezone ?? 'UTC',
    outputMode: (settings?.outputMode as StationSettings['outputMode'] | undefined) ?? 'offline',
    viewerUrl: settings?.viewerUrl ?? '/watch',
    previewUrl: settings?.previewUrl ?? '/watch?embed=1',
  };
}

export async function updateStationSettings(input: UpdateStationSettings): Promise<StationSettings> {
  const existing = await prisma.stationSettings.findFirst({
    orderBy: { updatedAt: 'desc' },
  });

  if (existing) {
    const updated = await prisma.stationSettings.update({
      where: { id: existing.id },
      data: {
        stationName: input.stationName,
        timezone: input.timezone,
        outputMode: input.outputMode,
        viewerUrl: input.viewerUrl,
        previewUrl: input.previewUrl,
      },
    });

    return {
      stationName: updated.stationName,
      timezone: updated.timezone,
      outputMode: updated.outputMode as StationSettings['outputMode'],
      viewerUrl: updated.viewerUrl,
      previewUrl: updated.previewUrl,
    };
  }

  const created = await prisma.stationSettings.create({
    data: {
      stationName: input.stationName,
      timezone: input.timezone,
      outputMode: input.outputMode,
      viewerUrl: input.viewerUrl,
      previewUrl: input.previewUrl,
    },
  });

  return {
    stationName: created.stationName,
    timezone: created.timezone,
    outputMode: created.outputMode as StationSettings['outputMode'],
    viewerUrl: created.viewerUrl,
    previewUrl: created.previewUrl,
  };
}

export async function listActiveWarnings(): Promise<SystemWarning[]> {
  const warnings = await prisma.systemWarning.findMany({
    where: {
      state: {
        in: [WarningState.OPEN, WarningState.ACKNOWLEDGED],
      },
    },
    orderBy: [{ severity: 'desc' }, { createdAt: 'desc' }],
  });

  return warnings.map((warning) => ({
    id: warning.id,
    code: warning.code,
    severity: mapWarningSeverity(warning.severity),
    state: mapWarningState(warning.state),
    message: warning.message,
    source: warning.source,
    createdAt: warning.createdAt.toISOString(),
    updatedAt: warning.updatedAt.toISOString(),
  }));
}

export async function listHeartbeats(): Promise<Heartbeat[]> {
  await syncCoreHeartbeats();

  const heartbeats = await prisma.heartbeat.findMany({
    orderBy: [{ checkedAt: 'desc' }, { component: 'asc' }],
  });

  return (heartbeats.length > 0 ? heartbeats : defaultHeartbeats()).map((heartbeat) => ({
    component: heartbeat.component,
    status: heartbeat.status as Heartbeat['status'],
    checkedAt: typeof heartbeat.checkedAt === 'string' ? heartbeat.checkedAt : heartbeat.checkedAt.toISOString(),
    detail: heartbeat.detail ?? undefined,
  }));
}

export async function updateHeartbeat(component: string, input: HeartbeatUpdate): Promise<Heartbeat> {
  const updated = await upsertHeartbeatRecord({
    component,
    status: input.status,
    detail: input.detail,
  });

  return {
    component: updated.component,
    status: updated.status as Heartbeat['status'],
    checkedAt: updated.checkedAt.toISOString(),
    detail: updated.detail ?? undefined,
  };
}

function mapActionState(state: WarningAction['state']): WarningState {
  switch (state) {
    case 'acknowledged':
      return WarningState.ACKNOWLEDGED;
    case 'resolved':
      return WarningState.RESOLVED;
    case 'suppressed':
      return WarningState.SUPPRESSED;
  }
}

export async function updateWarningState(id: string, action: WarningAction): Promise<SystemWarning | null> {
  const existing = await prisma.systemWarning.findUnique({
    where: { id },
  });

  if (!existing) {
    return null;
  }

  const updated = await prisma.systemWarning.update({
    where: { id },
    data: {
      state: mapActionState(action.state),
    },
  });

  return {
    id: updated.id,
    code: updated.code,
    severity: mapWarningSeverity(updated.severity),
    state: mapWarningState(updated.state),
    message: updated.message,
    source: updated.source,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}