import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";

export const DataContext = createContext(null);

const useDataStore = () => {
  const store = useContext(DataContext);
  if (!store) throw new Error("useDataStore must be used inside <DataProvider>.");
  return store;
};

export const useResource = (key, fetcher, enabled = true) => {
  const store = useDataStore();

  const entry = useSyncExternalStore(store.subscribe, () => (enabled ? store.get(key) : undefined));

  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    if (!enabled) return;
    store.load(key, () => fetcherRef.current());
  }, [store, key, enabled]);

  const refresh = useCallback(
    () => store.load(key, () => fetcherRef.current(), { force: true }),
    [store, key]
  );

  const status = entry?.status;
  return {
    data: entry?.data,
    loading: enabled && (status === undefined || status === "loading"),
    refreshing: status === "revalidating",
    error: entry?.error || null,
    refresh,
  };
};
