import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Collapse, IconButton, ListItemIcon } from '@mui/material';
import { Heart, MessageCircle, MoreHorizontal, Pencil, Trash2, Link2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import UserAvatar from './UserAvatar.jsx';
import CommentSection from './CommentSection.jsx';

export default function PostCard({ post: initial, onDeleted }) {
  const { user } = useAuth();
  const [post, setPost] = useState(initial);
  const [menu, setMenu] = useState(null);
  const [open, setOpen] = useState(false);
  const [likers, setLikers] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [edit, setEdit] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const mine = post.author?.id === user.id;
  const author = post.author || { fullName: 'Deleted user', username: 'deleted' };

  const toggleLike = async () => {
    const prev = post;
    const liked = !post.likedByMe;
    setPost({
      ...post,
      likedByMe: liked,
      likeCount: post.likeCount + (liked ? 1 : -1),
      likes: liked ? [...post.likes, { userId: user.id, username: user.username }] : post.likes.filter((l) => l.userId !== user.id),
    });
    try {
      await (liked ? api.post(`/posts/${post.id}/like`) : api.delete(`/posts/${post.id}/like`));
    } catch (e) {
      setPost(prev); // roll back the optimistic update
      toast.error(errMsg(e));
    }
  };

  const saveEdit = async () => {
    setBusy(true);
    try {
      const { data } = await api.put(`/posts/${post.id}`, { text: edit });
      setPost((p) => ({ ...p, text: data.data.post.text }));
      setEdit(null);
      toast.success('Post updated');
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/posts/${post.id}`);
      toast.success('Post deleted');
      onDeleted?.(post.id);
    } catch (e) { toast.error(errMsg(e)); setBusy(false); setConfirm(false); }
  };

  const copyLink = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/profile/${author.id}`).then(() => toast.success('Profile link copied'));
    setMenu(null);
  };

  return (
    <article className="card post">
      <div className="post-head">
        <Link to={author.id ? `/profile/${author.id}` : '#'}><UserAvatar user={author} /></Link>
        <div className="post-meta">
          <Link to={author.id ? `/profile/${author.id}` : '#'}><b>{author.fullName}</b></Link>
          <span>@{author.username} · {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
        </div>
        <IconButton onClick={(e) => setMenu(e.currentTarget)} aria-label="More options"><MoreHorizontal size={20} /></IconButton>
        <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
          {mine && post.text !== undefined && <MenuItem onClick={() => { setEdit(post.text); setMenu(null); }}><ListItemIcon><Pencil size={16} /></ListItemIcon>Edit post</MenuItem>}
          {mine && <MenuItem onClick={() => { setConfirm(true); setMenu(null); }} sx={{ color: 'error.main' }}><ListItemIcon sx={{ color: 'inherit' }}><Trash2 size={16} /></ListItemIcon>Delete post</MenuItem>}
          <MenuItem onClick={copyLink}><ListItemIcon><Link2 size={16} /></ListItemIcon>Copy author link</MenuItem>
        </Menu>
      </div>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.image && <img className="post-img" src={post.image} alt="Post attachment" loading="lazy" onClick={() => setZoom(true)} />}

      <div className="post-actions">
        <button className={`act ${post.likedByMe ? 'liked' : ''}`} onClick={toggleLike} aria-pressed={post.likedByMe} aria-label={post.likedByMe ? 'Unlike' : 'Like'}>
          <Heart size={19} />
        </button>
        <button className="count-link act" style={{ marginLeft: -12, paddingLeft: 0 }} onClick={() => post.likeCount && setLikers(true)} aria-label="See who liked this">
          {post.likeCount}
        </button>
        <button className="act" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <MessageCircle size={19} /> {post.commentCount}
        </button>
      </div>

      <Collapse in={open} unmountOnExit>
        <CommentSection postId={post.id} onCount={(n) => setPost((p) => ({ ...p, commentCount: n }))} />
      </Collapse>

      <Dialog open={likers} onClose={() => setLikers(false)} fullWidth maxWidth="xs">
        <DialogTitle>Liked by</DialogTitle>
        <DialogContent>
          {post.likes.map((l) => (
            <Link key={l.userId} to={`/profile/${l.userId}`} onClick={() => setLikers(false)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0' }}>
              <UserAvatar user={{ fullName: l.username }} size={34} /><b style={{ fontSize: 14 }}>@{l.username}</b>
            </Link>
          ))}
        </DialogContent>
      </Dialog>

      <Dialog open={zoom} onClose={() => setZoom(false)} maxWidth="lg" PaperProps={{ sx: { background: 'transparent', boxShadow: 'none' } }}>
        <img className="lightbox" src={post.image} alt="Post attachment enlarged" onClick={() => setZoom(false)} />
      </Dialog>

      <Dialog open={edit !== null} onClose={() => setEdit(null)} fullWidth maxWidth="sm">
        <DialogTitle>Edit post</DialogTitle>
        <DialogContent>
          <TextField autoFocus multiline minRows={3} fullWidth value={edit || ''} onChange={(e) => setEdit(e.target.value.slice(0, 500))} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEdit(null)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={saveEdit} disabled={busy || (!edit?.trim() && !post.image)}>Save changes</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirm} onClose={() => !busy && setConfirm(false)}>
        <DialogTitle>Delete this post?</DialogTitle>
        <DialogContent><p className="muted" style={{ margin: 0 }}>This also removes its likes and comments. You can't undo this.</p></DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setConfirm(false)} color="inherit" disabled={busy}>Cancel</Button>
          <Button variant="contained" color="error" onClick={remove} disabled={busy}>Delete post</Button>
        </DialogActions>
      </Dialog>
    </article>
  );
}
