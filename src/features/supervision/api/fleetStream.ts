import { FRAME_TIMEOUT_MS, parseSnapshot, type FleetStreamState } from "../model/stream";

type StreamSource = Pick<EventSource, "addEventListener" | "close">;
type Timer = ReturnType<typeof setTimeout>;
type Dependencies = {
  open: () => StreamSource;
  now: () => number;
  schedule: (callback: () => void, delay: number) => Timer;
  cancel: (timer: Timer) => void;
};

const defaults: Dependencies = {
  open: () => new EventSource("/api/admin/tracking/live"),
  now: Date.now,
  schedule: setTimeout,
  cancel: clearTimeout,
};

/** One connection per RTK cache entry. Close and invalidate before retrying. */
export function connectFleetStream(
  publish: (state: FleetStreamState) => void,
  deps: Dependencies = defaults,
): () => void {
  let source: StreamSource | undefined;
  let timer: Timer | undefined;
  let disposed = false;
  let backoff = 5000;

  function clearTimer() {
    if (timer !== undefined) deps.cancel(timer);
    timer = undefined;
  }

  function closeSource() {
    const previous = source;
    source = undefined;
    previous?.close();
  }

  function retry() {
    if (disposed) return;
    clearTimer();
    closeSource();
    publish({ status: "unavailable", snapshot: null });
    const delay = backoff;
    backoff = Math.min(backoff * 2, 30_000);
    timer = deps.schedule(connect, delay);
  }

  function connect() {
    if (disposed) return;
    clearTimer();
    publish({ status: "connecting", snapshot: null });
    let connection: StreamSource;
    try {
      connection = deps.open();
    } catch {
      retry();
      return;
    }
    source = connection;
    const current = () => !disposed && source === connection;
    const fail = () => { if (current()) retry(); };
    const watchdog = () => {
      clearTimer();
      timer = deps.schedule(fail, FRAME_TIMEOUT_MS);
    };
    connection.addEventListener("snapshot", event => {
      if (!current()) return;
      const raw = (event as MessageEvent<unknown>).data;
      const snapshot = typeof raw === "string" ? parseSnapshot(raw) : null;
      if (!snapshot) return retry();
      backoff = 5000;
      publish({ status: "live", snapshot, receivedAt: deps.now() });
      watchdog();
    });
    connection.addEventListener("unavailable", fail);
    connection.addEventListener("error", fail);
    watchdog();
  }

  connect();
  return () => {
    disposed = true;
    clearTimer();
    closeSource();
  };
}
