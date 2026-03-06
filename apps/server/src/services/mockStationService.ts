export interface MockUser {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'scheduler' | 'engineer' | 'viewer';
}

export interface SessionUser {
  id: string;
  username: string;
  role: MockUser['role'];
}

const demoUsers: MockUser[] = [
  {
    id: 'usr_admin',
    username: 'admin',
    password: 'admin',
    role: 'admin',
  },
];

const activeWarnings = [
  {
    id: 'warn_stream_preview',
    code: 'PREVIEW_PLACEHOLDER',
    severity: 'info',
    state: 'open',
    message: 'Live preview is currently a placeholder until the playout pipeline is wired up.',
    source: 'web-preview',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const heartbeats = [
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

export function authenticateUser(username: string, password: string): SessionUser | null {
  const user = demoUsers.find((entry) => entry.username === username && entry.password === password);

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    username: user.username,
    role: user.role,
  };
}

export function getStationStatus() {
  return {
    stationName: 'TinyStationRunner',
    timezone: 'UTC',
    currentItem: 'Phase 0 placeholder loop',
    nextItem: 'Live preview placeholder',
    output: {
      mode: 'offline',
      viewerUrl: '/watch',
      previewUrl: '/watch?embed=1',
      isLive: false,
    },
    activeWarnings,
    heartbeats,
  };
}
