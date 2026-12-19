import { Bell } from 'lucide-react';

export default function Notifications() {
  return (
    <div className="card empty">
      <div className="ico"><Bell size={24} /></div>
      <h3>No notifications yet</h3>
      <p>Likes and comments on your posts will show up here once notifications are switched on.</p>
    </div>
  );
}
