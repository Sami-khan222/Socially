import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, TextField, CircularProgress } from '@mui/material';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../services/api.js';
import { emailOk, usernameOk, passwordStrength } from '../utils/validators.js';
import AuthShell from '../components/AuthShell.jsx';
import PasswordField from '../components/PasswordField.jsx';

export default function Signup() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ fullName: '', username: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const st = passwordStrength(f.password);

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.fullName.trim().length < 2) er.fullName = 'Enter your full name';
    if (!usernameOk(f.username)) er.username = '3-20 letters, numbers or underscores';
    if (!emailOk(f.email)) er.email = 'Enter a valid email address';
    if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) er.password = 'Use 8+ characters with a letter and a number';
    if (f.confirm !== f.password) er.confirm = "Passwords don't match";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await register({ fullName: f.fullName.trim(), username: f.username.trim(), email: f.email.trim(), password: f.password });
      toast.success('Welcome to Socially');
      nav('/');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <AuthShell>
      <form className="auth-form" onSubmit={submit} noValidate>
        <div><h2>Create your account</h2><p className="muted" style={{ margin: '6px 0 0' }}>It takes less than a minute.</p></div>
        <TextField label="Full name" autoComplete="name" value={f.fullName} onChange={set('fullName')} error={!!errors.fullName} helperText={errors.fullName} fullWidth />
        <TextField label="Username" autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value.toLowerCase() })} error={!!errors.username} helperText={errors.username} fullWidth />
        <TextField label="Email" type="email" autoComplete="email" value={f.email} onChange={set('email')} error={!!errors.email} helperText={errors.email} fullWidth />
        <div>
          <PasswordField autoComplete="new-password" value={f.password} onChange={set('password')} error={!!errors.password} helperText={errors.password} />
          {f.password && (
            <>
              <div className="strength" aria-hidden>{[1, 2, 3, 4].map((i) => <i key={i} style={{ background: st.score >= i ? st.color : undefined }} />)}</div>
              <span className="muted" style={{ fontSize: 12.5 }}>Password strength: {st.label}</span>
            </>
          )}
        </div>
        <PasswordField label="Confirm password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} error={!!errors.confirm} helperText={errors.confirm} />
        <Button type="submit" variant="contained" size="large" disabled={busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}>Create account</Button>
        <p className="muted" style={{ textAlign: 'center', margin: 0 }}>Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>Log in</Link></p>
      </form>
    </AuthShell>
  );
}
