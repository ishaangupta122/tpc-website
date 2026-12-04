const DEFAULT_STALE_TIME = 5 * 60 * 1000;

export const createDataStore = ({ staleTime = DEFAULT_STALE_TIME } = {}) => {
  const entries = new Map();
  const pending = new Map();
  const listeners = new Set();
  let sequence = 0;

  const emit = () => listeners.forEach((listener) => listener());

  const set = (key, entry) => {
    entries.set(key, entry);
    emit();
  };

  const isFresh = (entry) =>
    entry?.status === "success" && Date.now() - entry.updatedAt < staleTime;

  const load = (key, fetcher, { force = false } = {}) => {
    const current = entries.get(key);
    const inFlight = pending.get(key);

    if (!force) {
      if (inFlight) return inFlight.promise;
      if (isFresh(current)) return Promise.resolve(current.data);
    }

    const id = ++sequence;
    const hasData = current?.data !== undefined;

    set(key, {
      status: hasData ? "revalidating" : "loading",
      data: current?.data,
      error: null,
      updatedAt: current?.updatedAt,
    });

    const isLatest = () => pending.get(key)?.id === id;

    const promise = Promise.resolve()
      .then(fetcher)
      .then(
        (data) => {
          if (!isLatest()) return data;
          set(key, { status: "success", data, error: null, updatedAt: Date.now() });
          return data;
        },
        (err) => {
          if (!isLatest()) return undefined;
          if (hasData) {
            set(key, {
              status: "success",
              data: current.data,
              error: null,
              updatedAt: current.updatedAt,
            });
          } else {
            set(key, {
              status: "error",
              data: undefined,
              error: err?.message || "Request failed",
              updatedAt: undefined,
            });
          }
          return undefined;
        }
      )
      .finally(() => {
        if (isLatest()) pending.delete(key);
      });

    pending.set(key, { id, promise });
    return promise;
  };

  return {
    get: (key) => entries.get(key),
    load,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
