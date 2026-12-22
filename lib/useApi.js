'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

// Loads data for a page and tracks loading and error states.
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    if (!path) return; // nothing to load for this visitor
    let ignore = false; // drops the answer of an old request (fast typing in search)
    setState((old) => ({ ...old, error: '', loading: true }));
    api(path)
      .then((data) => !ignore && setState({ data, error: '', loading: false }))
      .catch((e) => !ignore && setState({ data: null, error: e.message, loading: false }));
    return () => {
      ignore = true;
    };
  }, [path, version]);

  return { ...state, reload };
}
