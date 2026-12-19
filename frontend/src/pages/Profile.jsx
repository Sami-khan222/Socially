import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button, CircularProgress } from '@mui/material';
import { PencilLine } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import UserAvatar from '../components/UserAvatar.jsx';
import Feed from '../components/Feed.jsx';

export default function Profile() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null); setError('');
    api.get(`/users/${id}`).then((r) => setData(r.data.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error) return <div className="card empty"><h3>Profile unavailable</h3><p>{error}</p><Button component={Link} to="/" variant="contained">Back to home</Button></div>;
  if (!data) return <div style={{ textAlign: 'center', padding: 48 }}><CircularProgress /></div>;
  const { user, stats } = data;
  const own = me.id === user.id;

  return (
    <>
      <div className="card profile-head">
        <UserAvatar user={user} size={84} />
        <div className="profile-info">
          <h2>{user.fullName}</h2>
          <div className="muted">@{user.username}{own && user.email ? ` · ${user.email}` : ''}</div>
          <div className="stat-row">
            <div className="stat"><b>{stats.postsCount}</b><span>Posts</span></div>
            <div className="stat"><b>{stats.likesReceived}</b><span>Likes received</span></div>
          </div>
        </div>
        {own && <Button component={Link} to="/settings" variant="outlined" startIcon={<PencilLine size={16} />}>Edit profile</Button>}
      </div>
      <Feed key={id} path={`/users/${id}/posts`} emptyTitle="No posts yet" emptyText={own ? 'Share your first post from the home page.' : `${user.fullName} hasn't posted yet.`} />
    </>
  );
}
