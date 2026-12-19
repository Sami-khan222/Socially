import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { Search } from 'lucide-react';
import Feed from '../components/Feed.jsx';

export default function Explore() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') || '';
  const [text, setText] = useState(q);
  return (
    <>
      <h2 style={{ margin: '0 0 12px', fontSize: 22 }}>Explore</h2>
      <form onSubmit={(e) => { e.preventDefault(); setSp(text.trim() ? { q: text.trim() } : {}); }} style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 14, top: 14, color: 'var(--muted)' }} />
        <input className="search-input" style={{ height: 44, borderRadius: 12, background: '#fff' }} placeholder="Search posts by text" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search posts" />
      </form>
      <Feed key={q} path="/posts" params={q ? { q } : {}} emptyTitle={q ? `No posts match "${q}"` : 'Nothing to explore yet'} emptyText={q ? 'Try a different word.' : 'Posts will appear here as people share.'} />
    </>
  );
}
