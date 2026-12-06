import type { ReactElement } from 'react';

// TODO: read the data and the actions from usePlayerStore, one selector per value:
// const volume = usePlayerStore((state) => state.volume);
// - title of the current track → "Now playing: <title>", nothing playing → "Nothing is playing"
// - Prev / Next call prev() / next()
// - the third button is "Mute" or "Unmute" and calls toggleMute()
// - the slider calls setVolume(Number(value)); the label is "Volume: <n>" or "Volume: muted"

export function NowPlaying(): ReactElement {
  const title = undefined as string | undefined;
  const volume = 50;
  const muted = false;

  return (
    <section>
      <p>{title ? `Now playing: ${title}` : 'Nothing is playing'}</p>
      <div className="row">
        <button type="button">Prev</button>
        <button type="button">Next</button>
        <button type="button">{muted ? 'Unmute' : 'Mute'}</button>
      </div>
      <div className="row">
        <input type="range" aria-label="Volume" min={0} max={100} value={volume} readOnly />
        <span>{muted ? 'Volume: muted' : `Volume: ${volume}`}</span>
      </div>
    </section>
  );
}
