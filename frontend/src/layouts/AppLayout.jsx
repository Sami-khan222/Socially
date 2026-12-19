import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { IconButton, Menu, MenuItem, ListItemIcon } from '@mui/material';
import { Home, Compass, User, Bell, Settings, LogOut, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from '../components/Logo.jsx';
import UserAvatar from '../components/UserAvatar.jsx';
import RightRail from '../components/RightRail.jsx';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(null);
  const [q, setQ] = useState('');

  const items = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: `/profile/${user.id}`, label: 'My Profile', icon: User },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];
  const search = (e) => { e.preventDefault(); nav(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : '/explore'); };
  const doLogout = async () => { setMenu(null); await logout(); nav('/login'); };
  const cls = ({ isActive }) => `nav-item ${isActive ? 'active' : ''}`;

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Logo />
          <form className="topbar-search" onSubmit={search} role="search">
            <Search size={16} />
            <input className="search-input" placeholder="Search posts" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search posts" />
          </form>
          <div className="topbar-actions">
            <IconButton component={Link} to="/notifications" aria-label="Notifications"><Bell size={20} /></IconButton>
            <IconButton onClick={(e) => setMenu(e.currentTarget)} aria-label="Account menu"><UserAvatar user={user} size={32} /></IconButton>
            <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
              <MenuItem component={Link} to={`/profile/${user.id}`} onClick={() => setMenu(null)}><ListItemIcon><User size={16} /></ListItemIcon>My profile</MenuItem>
              <MenuItem component={Link} to="/settings" onClick={() => setMenu(null)}><ListItemIcon><Settings size={16} /></ListItemIcon>Settings</MenuItem>
              <MenuItem onClick={doLogout}><ListItemIcon><LogOut size={16} /></ListItemIcon>Log out</MenuItem>
            </Menu>
          </div>
        </div>
      </header>

      <div className="layout">
        <nav className="sidebar" aria-label="Primary">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={cls}><Icon size={20} />{label}</NavLink>
          ))}
          <hr />
          <button className="nav-item" onClick={doLogout}><LogOut size={20} />Log out</button>
        </nav>
        <main className="main" key={pathname}><Outlet /></main>
        <RightRail />
      </div>

      <nav className="bottom-nav" aria-label="Mobile">
        {[items[0], items[1], items[3], items[2]].map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}><Icon size={22} />{label === 'My Profile' ? 'Profile' : label}</NavLink>
        ))}
      </nav>
    </>
  );
}
