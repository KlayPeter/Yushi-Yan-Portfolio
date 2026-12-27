interface HistoryEntry {
  close: () => void;
  replay: () => void;
}

const handlers = new Map<string, HistoryEntry>();
let current: string | null = null;
let restoring = false;
let initialized = false;

export function initCaseHistory(): void {
  if (initialized) return;
  initialized = true;

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  history.replaceState(null, '');
  window.scrollTo({ left: 0, top: 0, behavior: 'instant' });

  window.addEventListener('popstate', (e: PopStateEvent) => {
    const next = (e.state as { project?: string } | null)?.project ?? null;
    if (next === current) return;
    restoring = true;
    try {
      if (current) handlers.get(current)?.close();
      if (next) handlers.get(next)?.replay();
    } finally {
      restoring = false;
    }
  });
}

export const caseHistory = {
  open(key: string, close: () => void, replay: () => void): void {
    handlers.set(key, { close, replay });
    if (!restoring) {
      history[current ? 'replaceState' : 'pushState']({ project: key }, '');
    }
    current = key;
  },
  leave(prefix: string): void {
    if (!current || !current.startsWith(`${prefix}:`)) return;
    current = null;
    const state = history.state as { project?: string } | null;
    if (!restoring && state?.project) {
      history.back();
    }
  },
};
