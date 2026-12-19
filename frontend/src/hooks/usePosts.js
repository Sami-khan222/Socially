import { useState, useRef, useCallback, useEffect } from 'react';
import api, { errMsg } from '../services/api.js';

export default function usePosts(path, params = {}) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const seq = useRef(0);
  const paramKey = JSON.stringify(params);

  const fetchPage = useCallback(async (p, reset = false) => {
    const id = ++seq.current;
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get(path, { params: { ...JSON.parse(paramKey), page: p, limit: 10 } });
      if (id !== seq.current) return;
      const d = data.data;
      setPosts((prev) => (reset ? d.posts : [...prev, ...d.posts.filter((n) => !prev.some((o) => o.id === n.id))]));
      setPage(p);
      setHasMore(d.hasMore);
    } catch (e) {
      if (id === seq.current) setError(errMsg(e));
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, [path, paramKey]);

  useEffect(() => { setPosts([]); setHasMore(true); fetchPage(1, true); }, [fetchPage]);

  return {
    posts, loading, error, hasMore,
    loadMore: () => !loading && hasMore && fetchPage(page + 1),
    retry: () => fetchPage(error && posts.length ? page + 1 : 1, !posts.length),
    prepend: (post) => setPosts((p) => [post, ...p]),
    remove: (id) => setPosts((p) => p.filter((x) => x.id !== id)),
  };
}
