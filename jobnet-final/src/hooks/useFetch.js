import { useCallback, useEffect, useRef, useState } from "react";
import { isAbortError } from "../services/api/ApiError";

export function useFetch(key, fetcher) {
  const fetcherRef = useRef(fetcher);
  const requestId = useRef(0);
  const forceNext = useRef(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [state, setState] = useState({ key: null, data: null, error: null, loading: key != null });

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    if (key == null) return undefined;

    const id = ++requestId.current;
    const controller = new AbortController();
    const force = forceNext.current;
    forceNext.current = false;

    setState((previous) => ({ ...previous, loading: true, error: null }));

    fetcherRef.current({ signal: controller.signal, force })
      .then((data) => {
        if (id === requestId.current) setState({ key, data, error: null, loading: false });
      })
      .catch((error) => {
        if (isAbortError(error) || id !== requestId.current) return;
        setState((previous) => ({ ...previous, key, error, loading: false }));
      });

    return () => controller.abort();
  }, [key, reloadToken]);

  const reload = useCallback(() => {
    forceNext.current = true;
    setReloadToken((token) => token + 1);
  }, []);

  return {
    data: state.data,
    error: state.error,
    loading: state.loading,
    isStale: state.key !== key,
    reload,
  };
}
