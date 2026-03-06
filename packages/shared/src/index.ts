import { z } from 'zod';

export const userRoleSchema = z.enum(['admin', 'scheduler', 'engineer', 'viewer']);
export type UserRole = z.infer<typeof userRoleSchema>;

export const loginRequestSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const loginResponseSchema = z.object({
  user: z.object({
    id: z.string(),
    username: z.string(),
    role: userRoleSchema,
  }),
  sessionId: z.string(),
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const warningSeveritySchema = z.enum(['info', 'warning', 'critical']);
export type WarningSeverity = z.infer<typeof warningSeveritySchema>;

export const warningStateSchema = z.enum(['open', 'acknowledged', 'resolved', 'suppressed']);
export type WarningState = z.infer<typeof warningStateSchema>;

export const systemWarningSchema = z.object({
  id: z.string(),
  code: z.string(),
  severity: warningSeveritySchema,
  state: warningStateSchema,
  message: z.string(),
  source: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type SystemWarning = z.infer<typeof systemWarningSchema>;

export const warningActionSchema = z.object({
  state: z.enum(['acknowledged', 'resolved', 'suppressed']),
});
export type WarningAction = z.infer<typeof warningActionSchema>;

export const heartbeatSchema = z.object({
  component: z.string(),
  status: z.enum(['healthy', 'degraded', 'down']),
  checkedAt: z.string(),
  detail: z.string().optional(),
});
export type Heartbeat = z.infer<typeof heartbeatSchema>;

export const heartbeatUpdateSchema = z.object({
  status: z.enum(['healthy', 'degraded', 'down']),
  detail: z.string().optional(),
});
export type HeartbeatUpdate = z.infer<typeof heartbeatUpdateSchema>;

export const streamInfoSchema = z.object({
  mode: z.enum(['offline', 'local', 'relay']),
  viewerUrl: z.string(),
  previewUrl: z.string(),
  isLive: z.boolean(),
});
export type StreamInfo = z.infer<typeof streamInfoSchema>;

export const playoutStateSchema = z.object({
  currentItem: z.string().min(1),
  nextItem: z.string().min(1),
  isLive: z.boolean(),
  updatedAt: z.string(),
});
export type PlayoutState = z.infer<typeof playoutStateSchema>;

export const updatePlayoutStateSchema = z.object({
  currentItem: z.string().min(1),
  nextItem: z.string().min(1),
  isLive: z.boolean(),
});
export type UpdatePlayoutState = z.infer<typeof updatePlayoutStateSchema>;

export const stationSettingsSchema = z.object({
  stationName: z.string().min(1),
  timezone: z.string().min(1),
  outputMode: z.enum(['offline', 'local', 'relay']),
  viewerUrl: z.string().min(1),
  previewUrl: z.string().min(1),
});
export type StationSettings = z.infer<typeof stationSettingsSchema>;

export const updateStationSettingsSchema = stationSettingsSchema;
export type UpdateStationSettings = z.infer<typeof updateStationSettingsSchema>;

export const stationStatusSchema = z.object({
  stationName: z.string(),
  timezone: z.string(),
  currentItem: z.string(),
  nextItem: z.string(),
  output: streamInfoSchema,
  activeWarnings: z.array(systemWarningSchema),
  heartbeats: z.array(heartbeatSchema),
});
export type StationStatus = z.infer<typeof stationStatusSchema>;

export const healthResponseSchema = z.object({
  status: z.enum(['ok', 'degraded']),
  app: z.string(),
  timestamp: z.string(),
});
export type HealthResponse = z.infer<typeof healthResponseSchema>;
