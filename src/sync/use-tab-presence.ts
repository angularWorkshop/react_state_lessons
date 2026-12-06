import { useEffect, useState } from 'react';

import { openChannel } from './channel';

export type PresenceMessage = { type: 'hello' | 'here' | 'bye'; tabId: string };

function isPresenceMessage(value: unknown): value is PresenceMessage {
  if (typeof value !== 'object' || value === null) return false;
  const { type, tabId } = value as Record<string, unknown>;
  return (type === 'hello' || type === 'here' || type === 'bye') && typeof tabId === 'string';
}

/**
 * How many other tabs have the same channel open.
 * A new tab says "hello", every open tab answers "here", a closing tab says "bye".
 */
export function useTabPresence(channelName: string, tabId: string): number {
  const [others, setOthers] = useState<readonly string[]>([]);

  useEffect(() => {
    const channel = openChannel<PresenceMessage>(channelName);
    const add = (id: string) => setOthers((current) => (current.includes(id) ? current : [...current, id]));
    const remove = (id: string) =>
      setOthers((current) => (current.includes(id) ? current.filter((other) => other !== id) : current));

    const unsubscribe = channel.subscribe((message) => {
      if (!isPresenceMessage(message) || message.tabId === tabId) return;
      if (message.type === 'hello') {
        add(message.tabId);
        channel.post({ type: 'here', tabId });
      } else if (message.type === 'here') {
        add(message.tabId);
      } else {
        remove(message.tabId);
      }
    });
    channel.post({ type: 'hello', tabId });

    return () => {
      // "bye" first: after close() the channel cannot send anything.
      channel.post({ type: 'bye', tabId });
      unsubscribe();
      channel.close();
      setOthers([]);
    };
  }, [channelName, tabId]);

  return others.length;
}
