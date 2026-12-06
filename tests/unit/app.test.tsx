import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen, within } from '@testing-library/react';

import { Playlist } from '../../src/components/playlist';
import { INITIAL_TRACKS } from '../../src/playlist/data';
import {
  createInitialState,
  playlistReducer,
  selectCurrentTrack,
  selectTotalDuration,
} from '../../src/playlist/reducer';
import type { PlaylistAction, PlaylistState } from '../../src/playlist/types';

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function initial(patch: Partial<PlaylistState> = {}): PlaylistState {
  return deepFreeze({ ...createInitialState(structuredClone(INITIAL_TRACKS)), ...patch });
}

function run(state: PlaylistState, ...actions: PlaylistAction[]): PlaylistState {
  return actions.reduce(playlistReducer, state);
}

function ids(state: PlaylistState): string[] {
  return state.tracks.map((track) => track.id);
}

describe('Reducer actions — playlistReducer', () => {
  it('adds a track and ignores a duplicate id', () => {
    const state = initial();
    const next = run(state, { type: 'added', track: { id: 't9', title: 'Bonus', duration: 60 } });

    expect(ids(next)).toEqual(['t1', 't2', 't3', 't4', 't9']);
    expect(playlistReducer(next, { type: 'added', track: { id: 't9', title: 'Copy', duration: 1 } })).toBe(next);
  });

  it('removes a track and ignores an unknown id', () => {
    const state = initial({ currentId: 't1', isPlaying: true });
    const next = run(state, { type: 'removed', id: 't3' });

    expect(ids(next)).toEqual(['t1', 't2', 't4']);
    expect(next.currentId).toBe('t1');
    expect(playlistReducer(state, { type: 'removed', id: 'nope' })).toBe(state);
  });

  it('removing the current track moves to its neighbour, or stops when the list is empty', () => {
    const middle = run(initial({ currentId: 't2', isPlaying: true }), { type: 'removed', id: 't2' });
    expect(middle).toMatchObject({ currentId: 't3', isPlaying: true });

    const last = run(initial({ currentId: 't4', isPlaying: true }), { type: 'removed', id: 't4' });
    expect(last.currentId).toBe('t3');

    const single = deepFreeze({ ...createInitialState([INITIAL_TRACKS[0]!]), currentId: 't1', isPlaying: true });
    expect(run(single, { type: 'removed', id: 't1' })).toMatchObject({ tracks: [], currentId: null, isPlaying: false });
  });

  it('moves tracks up and down; edges and unknown ids return the same state', () => {
    const state = initial();

    expect(ids(run(state, { type: 'moved', id: 't3', direction: 'up' }))).toEqual(['t1', 't3', 't2', 't4']);
    expect(ids(run(state, { type: 'moved', id: 't1', direction: 'down' }))).toEqual(['t2', 't1', 't3', 't4']);
    expect(playlistReducer(state, { type: 'moved', id: 't1', direction: 'up' })).toBe(state);
    expect(playlistReducer(state, { type: 'moved', id: 't4', direction: 'down' })).toBe(state);
    expect(playlistReducer(state, { type: 'moved', id: 'nope', direction: 'up' })).toBe(state);
  });

  it('plays and pauses; meaningless actions return the same state', () => {
    const state = initial();
    const playing = run(state, { type: 'played', id: 't3' });

    expect(playing).toMatchObject({ currentId: 't3', isPlaying: true });
    expect(run(playing, { type: 'paused' })).toMatchObject({ currentId: 't3', isPlaying: false });
    expect(playlistReducer(state, { type: 'played', id: 'nope' })).toBe(state);
    expect(playlistReducer(state, { type: 'paused' })).toBe(state);
  });

  it('skips forward: stops at the end, wraps around with repeat', () => {
    const fromNothing = run(initial(), { type: 'skipped', direction: 'next' });
    expect(fromNothing).toMatchObject({ currentId: 't1', isPlaying: true });

    const atEnd = initial({ currentId: 't4', isPlaying: true });
    expect(run(atEnd, { type: 'skipped', direction: 'next' })).toMatchObject({ currentId: 't4', isPlaying: false });
    expect(run(atEnd, { type: 'repeatToggled' }, { type: 'skipped', direction: 'next' })).toMatchObject({
      currentId: 't1',
      isPlaying: true,
      repeat: true,
    });
  });

  it('skips back: stays on the first track, wraps to the last with repeat', () => {
    const second = initial({ currentId: 't2', isPlaying: true });
    expect(run(second, { type: 'skipped', direction: 'previous' }).currentId).toBe('t1');

    const first = initial({ currentId: 't1', isPlaying: true });
    expect(playlistReducer(first, { type: 'skipped', direction: 'previous' })).toBe(first);
    expect(run(first, { type: 'repeatToggled' }, { type: 'skipped', direction: 'previous' }).currentId).toBe('t4');
  });

  it('throws on an unknown action', () => {
    const bogus = { type: 'bogus' } as unknown as PlaylistAction;
    expect(() => playlistReducer(initial(), bogus)).toThrow('Unknown action: bogus');
  });

  it('selects the current track and the total duration', () => {
    const state = run(initial(), { type: 'played', id: 't2' });

    expect(selectCurrentTrack(state)?.title).toBe('Morning Run');
    expect(selectCurrentTrack(initial())).toBeNull();
    expect(selectTotalDuration(state)).toBe(610);
  });
});

describe('Reducer actions — UI', () => {
  function click(name: string): void {
    fireEvent.click(screen.getByRole('button', { name }));
  }

  function trackTitles(): string[] {
    return within(screen.getByRole('list', { name: 'Tracks' }))
      .getAllByRole('listitem')
      .map((item) => item.querySelector('span')?.textContent ?? '');
  }

  it('plays, pauses and skips', () => {
    render(<Playlist />);
    expect(screen.getByRole('status')).toHaveTextContent('Nothing playing');

    click('Play Deep Focus');
    expect(screen.getByRole('status')).toHaveTextContent('Playing: Deep Focus');

    click('Pause');
    expect(screen.getByRole('status')).toHaveTextContent('Paused: Deep Focus');

    click('Next');
    expect(screen.getByRole('status')).toHaveTextContent('Playing: Outro');
  });

  it('moves and removes tracks and keeps the total in sync', () => {
    render(<Playlist />);
    expect(screen.getByText('Total: 10:10')).toBeInTheDocument();

    click('Move Outro up');
    click('Remove Intro');

    expect(trackTitles()).toEqual(['Morning Run (3:30)', 'Outro (2:00)', 'Deep Focus (3:05)']);
    expect(screen.getByText('Total: 8:35')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Move Morning Run up' })).toBeDisabled();
  });

  it('adds tracks with unique ids, even after a removal', () => {
    render(<Playlist />);
    const add = screen.getByRole('button', { name: 'Add track' });

    fireEvent.change(screen.getByRole('textbox', { name: 'Track title' }), { target: { value: 'Encore' } });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Duration (seconds)' }), { target: { value: '-5' } });
    expect(add).toBeDisabled();

    click('Remove Intro');
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Duration (seconds)' }), { target: { value: '90' } });
    click('Add track');

    expect(trackTitles()).toContain('Encore (1:30)');
    expect(trackTitles()).toHaveLength(4);
    expect(screen.getByRole('textbox', { name: 'Track title' })).toHaveValue('');
  });
});

describe('Reducer actions — source checks', () => {
  const types = readFileSync(resolve(process.cwd(), 'src/playlist/types.ts'), 'utf8');
  const reducer = readFileSync(resolve(process.cwd(), 'src/playlist/reducer.ts'), 'utf8');

  it('actions are a union without optional fields, the default branch is exhaustive', () => {
    expect(types).not.toMatch(/\?:/);
    for (const type of ['added', 'removed', 'moved', 'played', 'paused', 'skipped', 'repeatToggled']) {
      expect(types).toMatch(new RegExp(`type:\\s*'${type}'`));
    }
    expect(reducer).toMatch(/function assertNever\(\s*\w+\s*:\s*never\s*\)/);
    expect(reducer).toMatch(/default:[\s\S]*assertNever\(action\)/);
    expect(reducer).not.toMatch(/action\.\w+!/);
  });
});
