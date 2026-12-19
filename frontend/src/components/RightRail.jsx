import { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function RightRail() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get(`/users/${user.id}`).then((r) => setStats(r.data.data.stats)).catch(() => {}); }, [user.id]);

  return (
    <aside className="rail">
      <div className="card pad">
        <h4>Your activity</h4>
        <p>How your posts are doing.</p>
        <div className="stat-row">
          <div className="stat"><b>{stats ? stats.postsCount : '–'}</b><span>Posts</span></div>
          <div className="stat"><b>{stats ? stats.likesReceived : '–'}</b><span>Likes received</span></div>
        </div>
      </div>
      <div className="card pad">
        <h4>Community guidelines</h4>
        <ul>
          <li>Be kind in comments.</li>
          <li>Share images you have the right to post.</li>
          <li>Keep posts under 500 characters.</li>
        </ul>
      </div>
      <p className="muted" style={{ fontSize: 12, padding: '0 6px' }}>Socially · Built for the 3W Full Stack assignment</p>
    </aside>
  );
}
