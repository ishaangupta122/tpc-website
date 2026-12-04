import {
  useCallback,
  useMemo,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export const createCrudContext = (name, api) =>
  createResourceContext(name, () => {
    const { items, loading, error, refresh, ensureLoaded } = useCrudState(api.list);

    const create = useCallback(
      async (data, file) => {
        const result = await api.create(data, file);
        await refresh();
        return result;
      },
      [refresh]
    );

    const update = useCallback(
      async (id, data, file) => {
        const result = await api.update(id, data, file);
        await refresh();
        return result;
      },
      [refresh]
    );

    const remove = useCallback(
      async (id) => {
        await api.remove(id);
        await refresh();
      },
      [refresh]
    );

    return useMemo(
      () => ({
        items,
        loading,
        error,
        refresh,
        ensureLoaded,
        create,
        update,
        remove,
      }),
      [items, loading, error, refresh, ensureLoaded, create, update, remove]
    );
  });

export const createResourceContext = (name, useValue) => {
  const Context = createContext(null);

  const Provider = ({ children }) => {
    return <Context.Provider value={useValue()}>{children}</Context.Provider>;
  };

  const useResource = () => {
    const context = useContext(Context);
    if (!context) throw new Error(`use${name} must be used inside <${name}Provider>`);
    const { ensureLoaded } = context;
    useEffect(() => {
      ensureLoaded();
    }, [ensureLoaded]);
    return context;
  };

  return { Provider, useResource };
};

export const useCrudState = (listFn) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const requested = useRef(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listFn());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [listFn]);

  const ensureLoaded = useCallback(() => {
    if (requested.current) return;
    requested.current = true;
    refresh();
  }, [refresh]);

  return { items, loading, error, refresh, ensureLoaded };
};
