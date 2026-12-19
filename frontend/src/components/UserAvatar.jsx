import { Avatar } from '@mui/material';

const hues = ['#635BFF', '#0EA5A4', '#E8590C', '#7C3AED', '#0369A1', '#BE185D'];
export default function UserAvatar({ user, size = 40 }) {
  const name = user?.fullName || user?.username || '?';
  const color = hues[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
  return (
    <Avatar src={user?.profileImage || undefined} alt={name} sx={{ width: size, height: size, bgcolor: color, fontSize: size * 0.4, fontWeight: 700 }}>
      {name.trim().charAt(0).toUpperCase()}
    </Avatar>
  );
}
