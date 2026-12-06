// TODO: count the other tabs that have the same channel open.
// Protocol: a new tab posts { type: 'hello', tabId }, open tabs answer { type: 'here', tabId },
// a tab that goes away posts { type: 'bye', tabId }.
export type PresenceMessage = { type: 'hello' | 'here' | 'bye'; tabId: string };

export function useTabPresence(channelName: string, tabId: string): number {
  void channelName;
  void tabId;
  return 0;
}
