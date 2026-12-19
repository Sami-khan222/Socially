import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircularProgress, IconButton } from '@mui/material';
import { Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import UserAvatar from './UserAvatar.jsx';

export default function CommentSection({ postId, onCount }) {
  const { user } = useAuth();
  const [comments, setComments] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => {
    setError('');
    api.get(`/posts/${postId}/comments`).then((r) => setComments(r.data.data.comments)).catch((e) => setError(errMsg(e)));
  };
  useEffect(load, [postId]); // eslint-disable-line react-hooks/exhaustive-deps

  const send = async () => {
    const t = text.trim();
    if (!t || busy) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/posts/${postId}/comments`, { text: t });
      setComments((c) => [data.data.comment, ...(c || [])]);
      onCount(data.data.commentCount);
      setText('');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="comments">
      <div className="comment-form" style={{ marginBottom: 16 }}>
        <UserAvatar user={user} size={32} />
        <input
          value={text}
          maxLength={300}
          placeholder="Write a comment"
          aria-label="Write a comment"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
        />
        <IconButton onClick={send} disabled={!text.trim() || busy} color="primary" aria-label="Send comment">
          {busy ? <CircularProgress size={18} /> : <Send size={18} />}
        </IconButton>
      </div>
      {error && <p className="muted">{error} <button className="count-link" style={{ color: 'var(--primary)' }} onClick={load}>Retry</button></p>}
      {!error && comments === null && <div className="skeleton" style={{ height: 44 }} />}
      {comments?.length === 0 && <p className="muted" style={{ textAlign: 'center', margin: '8px 0' }}>No comments yet. Start the conversation.</p>}
      {comments?.map((c) => (
        <div className="comment" key={c.id}>
          <UserAvatar user={c.author || { fullName: c.username }} size={32} />
          <div className="comment-bubble">
            <Link to={`/profile/${c.userId}`}><b>@{c.username}</b></Link>
            <small>{formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}</small>
            <p>{c.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
