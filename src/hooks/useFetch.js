import { useEffect, useState, useCallback } from 'react';
export default function useFetch(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => { setLoading(true); return fn().then(setData).catch(() => setData(null)).finally(() => setLoading(false)); }, deps); // eslint-disable-line
  useEffect(() => { load(); }, [load]);
  return { data, loading, reload: load };
}
