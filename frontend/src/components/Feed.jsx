import { useEffect, useRef } from 'react';
import { Button, CircularProgress } from '@mui/material';
import { Newspaper, WifiOff } from 'lucide-react';
import usePosts from '../hooks/usePosts.js';
import Composer from './Composer.jsx';
import PostCard from './PostCard.jsx';
import PostSkeleton from './Skeletons.jsx';

export default function Feed({ path, params, composer = false, emptyTitle = 'No posts yet', emptyText = 'Posts from the community will show up here.' }) {
  const { posts, loading, error, hasMore, loadMore, retry, prepend, remove } = usePosts(path, params);
  const sentinel = useRef();

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && !error && loadMore(), { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  });

  return (
    <>
      {composer && <Composer onCreated={prepend} />}
      {posts.map((p) => <PostCard key={p.id} post={p} onDeleted={remove} />)}
      {loading && (posts.length ? <div style={{ textAlign: 'center', padding: 16 }}><CircularProgress size={24} /></div> : [1, 2, 3].map((i) => <PostSkeleton key={i} />))}
      {error && (
        <div className="card empty">
          <div className="ico"><WifiOff size={24} /></div>
          <h3>Couldn't load posts</h3><p>{error}</p>
          <Button variant="contained" onClick={retry}>Try again</Button>
        </div>
      )}
      {!loading && !error && posts.length === 0 && (
        <div className="card empty">
          <div className="ico"><Newspaper size={24} /></div>
          <h3>{emptyTitle}</h3><p>{emptyText}</p>
        </div>
      )}
      {!loading && !hasMore && posts.length > 0 && <p className="muted" style={{ textAlign: 'center', padding: 16 }}>You're all caught up</p>}
      <div ref={sentinel} style={{ height: 1 }} />
    </>
  );
}
