/** The part of BroadcastChannel the app needs. Small enough to fake in tests. */
export interface TabChannel<T> {
  post(message: T): void;
  subscribe(listener: (message: T) => void): () => void;
  close(): void;
}

export type ChannelFactory = (name: string) => TabChannel<unknown>;

const noopChannel: TabChannel<unknown> = {
  post: () => {},
  subscribe: () => () => {},
  close: () => {},
};

export const browserChannelFactory: ChannelFactory = (name) => {
  // Old Safari, some WebViews and jsdom: no BroadcastChannel. The app keeps working, just without presence.
  if (typeof BroadcastChannel === 'undefined') {
    return noopChannel;
  }

  const channel = new BroadcastChannel(name);
  let closed = false;
  return {
    post(message) {
      // postMessage on a closed channel throws InvalidStateError.
      if (!closed) channel.postMessage(message);
    },
    subscribe(listener) {
      const onMessage = (event: MessageEvent) => listener(event.data);
      channel.addEventListener('message', onMessage);
      return () => channel.removeEventListener('message', onMessage);
    },
    close() {
      closed = true;
      channel.close();
    },
  };
};

let factory: ChannelFactory = browserChannelFactory;

/** Tests and unusual environments put their own transport here. null brings back the default. */
export function setChannelFactory(next: ChannelFactory | null): void {
  factory = next ?? browserChannelFactory;
}

export function openChannel<T>(name: string): TabChannel<T> {
  return factory(name) as TabChannel<T>;
}
