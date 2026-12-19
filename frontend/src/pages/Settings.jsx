import { useRef, useState } from 'react';
import { Button, TextField, CircularProgress } from '@mui/material';
import { Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import UserAvatar from '../components/UserAvatar.jsx';
import { usernameOk } from '../utils/validators.js';

export default function Settings() {
  const { user, setUser } = useAuth();
  const [fullName, setFullName] = useState(user.fullName);
  const [username, setUsername] = useState(user.username);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef();

  const pick = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) return toast.error('Use a JPG, PNG or WEBP image');
    if (f.size > 5 * 1024 * 1024) return toast.error('Image must be 5 MB or smaller');
    setFile(f); setPreview(URL.createObjectURL(f));
  };

  const valid = fullName.trim().length >= 2 && usernameOk(username);
  const dirty = fullName !== user.fullName || username !== user.username || file;

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('fullName', fullName.trim());
      fd.append('username', username.trim());
      if (file) fd.append('profileImage', file);
      const { data } = await api.put('/users/profile', fd);
      setUser(data.data.user);
      setFile(null);
      toast.success('Profile updated');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <form className="card pad" onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <h2 style={{ margin: 0, fontSize: 22 }}>Settings</h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <UserAvatar user={{ ...user, profileImage: preview || user.profileImage }} size={72} />
        <input ref={input} type="file" accept=".jpg,.jpeg,.png,.webp" hidden onChange={pick} />
        <Button variant="outlined" startIcon={<Camera size={16} />} onClick={() => input.current.click()}>Change photo</Button>
      </div>
      <TextField label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} inputProps={{ maxLength: 60 }} />
      <TextField label="Username" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} error={!usernameOk(username)} helperText={usernameOk(username) ? ' ' : '3-20 letters, numbers or underscores'} />
      <TextField label="Email" value={user.email} disabled helperText="Email can't be changed" />
      <Button type="submit" variant="contained" disabled={!valid || !dirty || busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null} sx={{ alignSelf: 'flex-start' }}>Save changes</Button>
    </form>
  );
}
