import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, TextField, Checkbox, FormControlLabel, CircularProgress } from '@mui/material';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../services/api.js';
import { emailOk } from '../utils/validators.js';
import AuthShell from '../components/AuthShell.jsx';
import PasswordField from '../components/PasswordField.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!emailOk(f.email)) er.email = 'Enter a valid email address';
    if (!f.password) er.password = 'Enter your password';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try { await login({ email: f.email, password: f.password }); nav('/'); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <AuthShell>
      <form className="auth-form" onSubmit={submit} noValidate>
        <div><h2>Welcome back</h2><p className="muted" style={{ margin: '6px 0 0' }}>Log in to see what's new.</p></div>
        <TextField label="Email" type="email" autoComplete="email" value={f.email} onChange={set('email')} error={!!errors.email} helperText={errors.email} fullWidth />
        <PasswordField autoComplete="current-password" value={f.password} onChange={set('password')} error={!!errors.password} helperText={errors.password} />
        <FormControlLabel control={<Checkbox defaultChecked size="small" />} label={<span style={{ fontSize: 14 }}>Remember me</span>} />
        <Button type="submit" variant="contained" size="large" disabled={busy} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}>Log in</Button>
        <p className="muted" style={{ textAlign: 'center', margin: 0 }}>New here? <Link to="/signup" style={{ color: 'var(--primary)', fontWeight: 700 }}>Create an account</Link></p>
      </form>
    </AuthShell>
  );
}
