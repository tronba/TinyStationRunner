export type OutputMode = 'offline' | 'local' | 'relay';

export interface MediaProbeSummary {
  path: string;
  durationSeconds: number;
  videoCodec?: string;
  audioCodec?: string;
  subtitleTracks: Array<{
    index: number;
    language?: string;
    title?: string;
  }>;
}

export interface StreamTarget {
  name: string;
  mode: OutputMode;
  url: string;
}

export function createLocalViewerPath(): string {
  return '/watch';
}

export function createAdminPreviewPath(): string {
  return '/admin';
}
