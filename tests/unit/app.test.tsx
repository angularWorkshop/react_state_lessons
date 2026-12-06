import { act, fireEvent, render, screen } from '@testing-library/react';

import { App } from '../../src/App';
import { usePlayerStore } from '../../src/store/player-store';

beforeEach(() => {
  act(() => {
    usePlayerStore.setState(usePlayerStore.getInitialState(), true);
  });
});

const store = () => usePlayerStore.getState();
const titles = () => store().tracks.map((track) => track.title);
const current = () => store().tracks.find((track) => track.id === store().currentId)?.title ?? null;

describe('Store — adding tracks', () => {
  it('starts empty with volume 50', () => {
    expect(store()).toMatchObject({ tracks: [], currentId: null, volume: 50, muted: false, nextId: 1 });
  });

  it('addTrack trims titles, ignores empty ones and case-insensitive duplicates', () => {
    act(() => {
      store().addTrack('  Intro ');
      store().addTrack('   ');
      store().addTrack('intro');
      store().addTrack('Outro');
    });

    expect(store().tracks).toEqual([
      { id: 1, title: 'Intro' },
      { id: 2, title: 'Outro' },
    ]);
    expect(store().nextId).toBe(3);
    expect(store().currentId).toBeNull();
  });

  it('addTracks reads fresh state on every step: unique ids, no duplicates inside one batch', () => {
    act(() => store().addTracks(['A', 'B', 'a', ' C ']));

    expect(store().tracks).toEqual([
      { id: 1, title: 'A' },
      { id: 2, title: 'B' },
      { id: 3, title: 'C' },
    ]);
  });
});

describe('Store — playback', () => {
  it('play ignores unknown ids', () => {
    act(() => {
      store().addTracks(['A', 'B']);
      store().play(2);
      store().play(42);
    });

    expect(current()).toBe('B');
  });

  it('next and prev wrap around and start from the edge when nothing is playing', () => {
    act(() => store().addTracks(['A', 'B', 'C']));

    act(() => store().next());
    expect(current()).toBe('A');
    act(() => {
      store().next();
      store().next();
      store().next();
    });
    expect(current()).toBe('A');

    act(() => store().prev());
    expect(current()).toBe('C');

    act(() => usePlayerStore.setState({ currentId: null }));
    act(() => store().prev());
    expect(current()).toBe('C');
  });

  it('ignored actions do not notify subscribers', () => {
    const listener = vi.fn();
    const unsubscribe = usePlayerStore.subscribe(listener);

    act(() => {
      store().next();
      store().prev();
      store().play(1);
      store().removeTrack(1);
      store().addTrack('  ');
    });
    unsubscribe();

    expect(listener).not.toHaveBeenCalled();
  });
});

describe('Store — removing tracks', () => {
  it('removing the current track moves playback to the track that took its place', () => {
    act(() => {
      store().addTracks(['A', 'B', 'C']);
      store().play(2);
      store().removeTrack(2);
    });

    expect(titles()).toEqual(['A', 'C']);
    expect(current()).toBe('C');
  });

  it('removing the last current track falls back to the previous one, then to nothing', () => {
    act(() => {
      store().addTracks(['A', 'B']);
      store().play(2);
      store().removeTrack(2);
    });
    expect(current()).toBe('A');

    act(() => store().removeTrack(1));
    expect(store().tracks).toEqual([]);
    expect(store().currentId).toBeNull();
  });

  it('removing another track keeps the current one', () => {
    act(() => {
      store().addTracks(['A', 'B', 'C']);
      store().play(3);
      store().removeTrack(1);
    });

    expect(current()).toBe('C');
  });
});

describe('Store — volume and reset', () => {
  it('setVolume clamps, rounds, unmutes and does not touch other fields', () => {
    act(() => store().addTracks(['A']));
    const tracksBefore = store().tracks;

    act(() => store().setVolume(140));
    expect(store().volume).toBe(100);
    act(() => store().setVolume(-5));
    expect(store().volume).toBe(0);

    act(() => store().toggleMute());
    act(() => store().setVolume(0));
    expect(store().muted).toBe(true);
    act(() => store().setVolume(33.6));
    expect(store()).toMatchObject({ volume: 34, muted: false });

    expect(store().tracks).toBe(tracksBefore);
  });

  it('reset restores initial data and keeps the actions working', () => {
    act(() => {
      store().addTracks(['A', 'B']);
      store().play(1);
      store().setVolume(80);
      store().reset();
    });

    expect(store()).toMatchObject({ tracks: [], currentId: null, volume: 50, muted: false, nextId: 1 });

    act(() => store().addTrack('After reset'));
    expect(store().tracks).toEqual([{ id: 1, title: 'After reset' }]);
  });
});

describe('UI', () => {
  it('adds tracks, plays, skips and removes them', () => {
    render(<App />);
    expect(screen.getByText('Nothing is playing')).toBeInTheDocument();
    expect(screen.getByText('Playlist is empty')).toBeInTheDocument();

    for (const title of ['Intro', 'Verse', 'Outro']) {
      fireEvent.change(screen.getByRole('textbox', { name: 'Track title' }), { target: { value: title } });
      fireEvent.click(screen.getByRole('button', { name: 'Add track' }));
    }
    expect(screen.getByRole('textbox', { name: 'Track title' })).toHaveValue('');

    fireEvent.click(screen.getByRole('button', { name: 'Verse' }));
    expect(screen.getByText('Now playing: Verse')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Verse' })).toHaveAttribute('aria-current', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Now playing: Outro')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove Outro' }));
    expect(screen.getByText('Now playing: Verse')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Outro' })).not.toBeInTheDocument();
  });

  it('shows volume and mute state', () => {
    render(<App />);
    expect(screen.getByText('Volume: 50')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), { target: { value: '70' } });
    expect(screen.getByText('Volume: 70')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Mute' }));
    expect(screen.getByText('Volume: muted')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Unmute' }));
    expect(screen.getByText('Volume: 70')).toBeInTheDocument();
  });
});
