import { useCallback, useEffect, useRef, useState } from 'react';

/** Runs an async loader, exposes {data, loading, error, reload}. Ignores stale responses. */
export function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const id = useRef(0);
  const run = useCallback(() => {
    const mine = ++id.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    loader()
      .then((data) => mine === id.current && setState({ data, loading: false, error: null }))
      .catch((e) => e.name !== 'AbortError' && mine === id.current && setState({ data: null, loading: false, error: e.message }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { run(); }, [run]);
  return { ...state, reload: run };
}
