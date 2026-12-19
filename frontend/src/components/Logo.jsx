import { Link } from 'react-router-dom';

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="logo" style={light ? { color: '#fff' } : undefined} aria-label="Socially home">
      <span className="logo-mark">
        <svg width="20" height="20" viewBox="0 0 32 32" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round">
          <path d="M8 21c0-5.5 3.6-9 8-9s8 3.5 8 9" /><path d="M12.5 24c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5" /><circle cx="16" cy="7" r="1.6" fill="#fff" />
        </svg>
      </span>
      Socially
    </Link>
  );
}
