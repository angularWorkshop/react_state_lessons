import type { Track } from './types';

export const INITIAL_TRACKS: Track[] = [
  { id: 't1', title: 'Intro', duration: 95 },
  { id: 't2', title: 'Morning Run', duration: 210 },
  { id: 't3', title: 'Deep Focus', duration: 185 },
  { id: 't4', title: 'Outro', duration: 120 },
];

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}
