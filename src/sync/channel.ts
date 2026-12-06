// TODO: a thin wrapper around BroadcastChannel behind a replaceable factory.
// Some environments have no BroadcastChannel at all (jsdom, old WebViews): the app must still work.
// A closed BroadcastChannel throws on postMessage.

/** The part of BroadcastChannel the app needs. Small enough to fake in tests. */
export interface TabChannel<T> {
  post(message: T): void;
  subscribe(listener: (message: T) => void): () => void;
  close(): void;
}

export type ChannelFactory = (name: string) => TabChannel<unknown>;

export const browserChannelFactory: ChannelFactory = (name) => {
  // TODO
  void name;
  return { post: () => {}, subscribe: () => () => {}, close: () => {} };
};

let factory: ChannelFactory = browserChannelFactory;

/** Tests and unusual environments put their own transport here. null brings back the default. */
export function setChannelFactory(next: ChannelFactory | null): void {
  // TODO
  if (next) factory = next;
}

export function openChannel<T>(name: string): TabChannel<T> {
  return factory(name) as TabChannel<T>;
}
