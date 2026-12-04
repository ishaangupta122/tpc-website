import { useCallback, useEffect, useState } from "react";

export const useLoad = (load, failMsg = "Could not load this page.") => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await load());
    } catch (err) {
      setError(err.message || failMsg);
    } finally {
      setLoading(false);
    }
  }, [load, failMsg]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
};

export const savedOrNull = (record) => (record && record._id ? record : null);
