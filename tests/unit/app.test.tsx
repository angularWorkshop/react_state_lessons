import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen } from '@testing-library/react';
import { createActor } from 'xstate';

import { Player } from '../../src/components/player';
import { playerMachine, type PlayerEvent, type Track } from '../../src/machines/player-machine';

const TRACKS: Track[] = [
  { id: 'a', title: 'Alpha' },
  { id: 'b', title: 'Beta' },
  { id: 'c', title: 'Gamma' },
];

function start(tracks: Track[] = TRACKS, volume?: number) {
  const actor = createActor(playerMachine, { input: volume === undefined ? { tracks } : { tracks, volume } });
  actor.start();
  const send = (...events: PlayerEvent[]) => events.forEach((event) => actor.send(event));
  const snap = () => actor.getSnapshot();
  return { actor, send, snap };
}

const button = (name: string) => screen.getByRole('button', { name });
const status = () => screen.getByRole('status');

describe('playerMachine (no React)', () => {
  it('starts stopped with context built from input', () => {
    const { snap } = start();
    expect(snap().value).toBe('stopped');
    expect(snap().context).toEqual({ tracks: TRACKS, index: 0, volume: 50, muted: false, repeat: false });

    expect(start(TRACKS, 150).snap().context.volume).toBe(100);
    expect(start(TRACKS, 33.6).snap().context.volume).toBe(34);
  });

  it('PLAY is guarded: an empty playlist stays stopped', () => {
    const empty = start([]);
    expect(empty.snap().can({ type: 'PLAY' })).toBe(false);
    empty.send({ type: 'PLAY' });
    expect(empty.snap().value).toBe('stopped');

    const { send, snap } = start();
    send({ type: 'PLAY' });
    expect(snap().value).toEqual({ active: 'playing' });
  });

  it('moves between nested states; STOP works from playing and from paused and keeps the track', () => {
    const { send, snap } = start();
    send({ type: 'PLAY' }, { type: 'NEXT' }, { type: 'PAUSE' });
    expect(snap().value).toEqual({ active: 'paused' });
    expect(snap().can({ type: 'PAUSE' })).toBe(false);

    send({ type: 'STOP' });
    expect(snap().value).toBe('stopped');
    expect(snap().context.index).toBe(1);

    send({ type: 'PLAY' }, { type: 'STOP' });
    expect(snap().value).toBe('stopped');
    send({ type: 'PLAY' });
    expect(snap().value).toEqual({ active: 'playing' });
    expect(snap().context.index).toBe(1);
  });

  it('NEXT and PREV keep the child state and are blocked at the edges and while stopped', () => {
    const { send, snap } = start();
    expect(snap().can({ type: 'NEXT' })).toBe(false);

    send({ type: 'PLAY' }, { type: 'PAUSE' }, { type: 'NEXT' });
    expect(snap().value).toEqual({ active: 'paused' });
    expect(snap().context.index).toBe(1);

    send({ type: 'NEXT' }, { type: 'NEXT' });
    expect(snap().context.index).toBe(2);
    expect(snap().can({ type: 'NEXT' })).toBe(false);

    send({ type: 'PREV' }, { type: 'PREV' }, { type: 'PREV' });
    expect(snap().context.index).toBe(0);
    expect(snap().can({ type: 'PREV' })).toBe(false);
    expect(snap().value).toEqual({ active: 'paused' });
  });

  it('ENDED plays the next track, stops after the last one, or starts over with repeat', () => {
    const { send, snap } = start();
    send({ type: 'PLAY' }, { type: 'ENDED' });
    expect(snap().value).toEqual({ active: 'playing' });
    expect(snap().context.index).toBe(1);

    send({ type: 'ENDED' }, { type: 'ENDED' });
    expect(snap().value).toBe('stopped');
    expect(snap().context.index).toBe(0);

    send({ type: 'TOGGLE_REPEAT' }, { type: 'SELECT', index: 2 }, { type: 'ENDED' });
    expect(snap().value).toEqual({ active: 'playing' });
    expect(snap().context.index).toBe(0);

    send({ type: 'PAUSE' }, { type: 'ENDED' });
    expect(snap().value).toEqual({ active: 'paused' });
    expect(snap().context.index).toBe(0);
  });

  it('SELECT ignores invalid indexes and always lands in playing', () => {
    const { send, snap } = start();
    for (const index of [-1, 3, 1.5]) {
      expect(snap().can({ type: 'SELECT', index })).toBe(false);
      send({ type: 'SELECT', index });
    }
    expect(snap().value).toBe('stopped');
    expect(snap().context.index).toBe(0);

    send({ type: 'SELECT', index: 2 });
    expect(snap().value).toEqual({ active: 'playing' });
    expect(snap().context.index).toBe(2);

    send({ type: 'PAUSE' }, { type: 'SELECT', index: 1 });
    expect(snap().value).toEqual({ active: 'playing' });
    expect(snap().context.index).toBe(1);
  });

  it('volume is clamped and rounded, NaN is ignored, a positive volume unmutes', () => {
    const { send, snap } = start();
    send({ type: 'VOLUME', value: 140 });
    expect(snap().context.volume).toBe(100);
    send({ type: 'VOLUME', value: -5 });
    expect(snap().context.volume).toBe(0);
    send({ type: 'VOLUME', value: 41.4 });
    expect(snap().context.volume).toBe(41);

    const before = snap();
    send({ type: 'VOLUME', value: Number.NaN });
    expect(snap()).toBe(before);

    send({ type: 'TOGGLE_MUTE' });
    expect(snap().context).toMatchObject({ muted: true, volume: 41 });
    send({ type: 'VOLUME', value: 0 });
    expect(snap().context).toMatchObject({ muted: true, volume: 0 });
    send({ type: 'PLAY' }, { type: 'VOLUME', value: 60 });
    expect(snap().context).toMatchObject({ muted: false, volume: 60 });
    expect(snap().value).toEqual({ active: 'playing' });
  });
});

describe('Player UI', () => {
  it('plays, pauses and stops', () => {
    render(<Player tracks={TRACKS} />);
    expect(status()).toHaveTextContent('Stopped');
    expect(button('Stop')).toBeDisabled();
    expect(button('Next')).toBeDisabled();
    expect(button('Previous')).toBeDisabled();

    fireEvent.click(button('Play'));
    expect(status()).toHaveTextContent('Playing: Alpha');
    expect(screen.queryByRole('button', { name: 'Play' })).not.toBeInTheDocument();

    fireEvent.click(button('Pause'));
    expect(status()).toHaveTextContent('Paused: Alpha');

    fireEvent.click(button('Stop'));
    expect(status()).toHaveTextContent('Stopped');
    expect(button('Play')).toBeEnabled();
  });

  it('Next and Previous follow the guards and the playlist marks the current track', () => {
    render(<Player tracks={TRACKS} />);
    const list = screen.getByRole('list', { name: 'Playlist' });
    expect(list.querySelector('[aria-current="true"]')).toBeNull();

    fireEvent.click(button('Play'));
    fireEvent.click(button('Pause'));
    fireEvent.click(button('Next'));
    expect(status()).toHaveTextContent('Paused: Beta');
    expect(button('Beta')).toHaveAttribute('aria-current', 'true');
    expect(button('Alpha')).not.toHaveAttribute('aria-current');

    fireEvent.click(button('Next'));
    expect(button('Next')).toBeDisabled();
    expect(button('Previous')).toBeEnabled();
  });

  it('clicking a track plays it; an empty playlist cannot be played', () => {
    const { unmount } = render(<Player tracks={TRACKS} />);
    fireEvent.click(button('Gamma'));
    expect(status()).toHaveTextContent('Playing: Gamma');
    unmount();

    render(<Player tracks={[]} />);
    expect(status()).toHaveTextContent('No tracks');
    expect(button('Play')).toBeDisabled();
    expect(screen.getByText('Playlist is empty')).toBeInTheDocument();
  });

  it('volume, mute and repeat controls', () => {
    render(<Player tracks={TRACKS} />);
    const slider = screen.getByRole('slider', { name: 'Volume' });
    expect(screen.getByText('Volume: 50')).toBeInTheDocument();

    fireEvent.change(slider, { target: { value: '80' } });
    expect(screen.getByText('Volume: 80')).toBeInTheDocument();

    fireEvent.click(button('Mute'));
    expect(screen.getByText('Muted')).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: '30' } });
    expect(screen.getByText('Volume: 30')).toBeInTheDocument();
    expect(button('Mute')).toBeInTheDocument();

    expect(button('Repeat')).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(button('Repeat'));
    expect(button('Repeat')).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('builds the machine with setup() and drives the UI with useMachine', () => {
    const machine = read('src/machines/player-machine.ts');
    expect(machine).toMatch(/setup\(\{/);
    expect(machine).toMatch(/\.createMachine\(/);
    expect(machine).toMatch(/assign\(/);

    const player = read('src/components/player.tsx');
    expect(player).toMatch(/useMachine\(\s*playerMachine/);
    for (const file of ['src/components/player.tsx', 'src/components/playlist.tsx']) {
      expect(read(file)).not.toMatch(/useState|useReducer/);
    }
  });
});
