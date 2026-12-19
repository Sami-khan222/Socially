import Logo from './Logo.jsx';

export default function AuthShell({ children }) {
  return (
    <div className="auth">
      <aside className="auth-aside">
        <Logo light />
        <div>
          <h1>Share what you're building, thinking and seeing.</h1>
          <p>Post text or photos, like and comment on what others share, and keep your own profile in one place.</p>
        </div>
        <span style={{ color: '#718096', fontSize: 13 }}>Socially</span>
      </aside>
      <main className="auth-main">{children}</main>
    </div>
  );
}
