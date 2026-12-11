import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/client';

interface ResourceState<T> {
  data: T | null;
  error: string | null;
}

/**
 * Loads async data whenever `key` changes, ignoring stale responses.
 * `reload()` re-runs the fetch on demand (e.g. after a mutation).
 * State is only set from promise callbacks, never synchronously in the effect.
 */
export function useResource<T>(fetcher: () => Promise<T>, key: string) {
  const [state, setState] = useState<ResourceState<T>>({ data: null, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let stale = false;
    fetcher().then(
      (data) => !stale && setState({ data, error: null }),
      (err: unknown) =>
        !stale && setState({ data: null, error: err instanceof ApiError ? err.message : 'Something went wrong' }),
    );
    return () => {
      stale = true;
    };
    // The fetcher is re-created on every render; `key` identifies what to load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback(
    (update: (current: T | null) => T | null) => setState((s) => ({ ...s, data: update(s.data) })),
    [],
  );

  return { ...state, loading: state.data === null && state.error === null, reload, setData };
}
