import { useRef, useState, useEffect } from 'react';
import { Button, CircularProgress, IconButton } from '@mui/material';
import { ImagePlus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import UserAvatar from './UserAvatar.jsx';

const MAX = 500;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function Composer({ onCreated }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef();

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const pick = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!TYPES.includes(f.type)) return toast.error('Use a JPG, PNG or WEBP image');
    if (f.size > 5 * 1024 * 1024) return toast.error('Image must be 5 MB or smaller');
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };
  const clearImage = () => { setFile(null); setPreview(''); };
  const canPost = (text.trim() || file) && text.length <= MAX && !busy;

  const submit = async () => {
    if (!canPost) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('text', text.trim());
      if (file) fd.append('image', file);
      const { data } = await api.post('/posts', fd);
      onCreated(data.data.post);
      setText(''); clearImage();
      toast.success('Post published');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card composer">
      <UserAvatar user={user} />
      <div className="composer-body">
        <textarea
          rows={text.length > 80 ? 4 : 2}
          placeholder={`What's on your mind, ${user.fullName.split(' ')[0]}?`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Post text"
        />
        {preview && (
          <div className="preview">
            <img src={preview} alt="Selected upload preview" />
            <button className="x" onClick={clearImage} aria-label="Remove image"><X size={16} /></button>
          </div>
        )}
        <div className="composer-foot">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input ref={input} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" hidden onChange={pick} />
            <IconButton onClick={() => input.current.click()} aria-label="Add image" sx={{ color: 'primary.main' }}><ImagePlus size={20} /></IconButton>
            <span className={`count ${text.length > MAX - 40 ? 'warn' : ''}`}>{text.length}/{MAX}</span>
          </div>
          <Button variant="contained" onClick={submit} disabled={!canPost} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}>
            {busy ? 'Publishing' : 'Publish'}
          </Button>
        </div>
      </div>
    </div>
  );
}
