/**
 * Whether the API answered the last request. A request that got no response at
 * all (no network, server down, timeout) flips it to offline; any response,
 * even an error status, means the server is reachable again.
 */
type Listener = (offline: boolean) => void;

let offline = false;
const listeners = new Set<Listener>();

function set(next: boolean) {
  if (next === offline) return;
  offline = next;
  listeners.forEach((listener) => listener(offline));
}

export const connectivity = {
  isOffline: () => offline,
  reportReachable: () => set(false),
  reportUnreachable: () => set(true),
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
