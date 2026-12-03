import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info, KeyRound, LogIn, Moon, Sun } from 'lucide-react';
import { Modal } from '../components/Modal';
import { useApp } from '../context/AppContext';

export const LoginPage: React.FC = () => {
  const { login, loginDemo, resetPasswordDemo, preferences, toggleTheme } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('elena.vance@meetmind.local');
  const [password, setPassword] = useState('MeetMind@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [error, setError] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('elena.vance@meetmind.local');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetMsg, setResetMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEmailError('');
    setPasswordError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setPasswordError('Password is required.');
      return;
    }
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error || 'Login failed');
      return;
    }
    navigate('/dashboard');
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setResetMsg('');
    const res = resetPasswordDemo(resetEmail, resetNewPass);
    if (!res.ok) {
      setResetMsg(res.error || 'Could not reset password.');
      return;
    }
    setForgotOpen(false);
    setPassword(resetNewPass);
    setEmail(resetEmail);
    setResetNewPass('');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-app)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div className="flex items-center justify-between" style={{ marginBottom: 14 }}>
          <Link to="/" className="brand-mark">
            <span className="brand-badge">M</span>
            <span>MeetMind</span>
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {preferences.theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>

        <div className="card">
          <div className="card-header">
            <h1 style={{ margin: 0, fontSize: 17 }}>Sign in to MeetMind</h1>
            <span className="badge badge-neutral">Demo Auth</span>
          </div>
          <div className="card-body">
            <div className="notice-banner" style={{ marginBottom: 14 }}>
              <Info size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
              <span>
                Local authentication simulation stored in browser LocalStorage. Not production-grade
                identity verification.
              </span>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="login-email">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="input"
                  value={email}
                  aria-invalid={Boolean(emailError)}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  required
                  placeholder="name@company.local"
                />
                {emailError && <span className="form-error">{emailError}</span>}
              </div>

              <div className="form-group">
                <div className="flex items-center justify-between">
                  <label className="form-label" htmlFor="login-password">
                    Password
                  </label>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: '2px 4px', minHeight: 'auto', fontSize: 11 }}
                    onClick={() => setForgotOpen(true)}
                  >
                    Forgot password?
                  </button>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    style={{ paddingRight: 36 }}
                    value={password}
                    aria-invalid={Boolean(passwordError)}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError('');
                    }}
                    required
                  />
                  {passwordError && <span className="form-error">{passwordError}</span>}
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    style={{ position: 'absolute', right: 2, top: 2, minHeight: 30, minWidth: 30 }}
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="form-error" role="alert" style={{ marginBottom: 10 }}>
                  {error}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  <LogIn size={15} /> Sign In
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    loginDemo();
                    navigate('/dashboard');
                  }}
                >
                  Quick Sign In as Demo Lead (Elena Vance)
                </button>
              </div>
            </form>

            <p className="muted" style={{ textAlign: 'center', margin: '14px 0 0', fontSize: 12 }}>
              New to this workspace?{' '}
              <Link to="/register" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                Create a local account
              </Link>
            </p>
          </div>
        </div>
      </div>

      <Modal
        open={forgotOpen}
        title="Reset Demo Account Password"
        onClose={() => setForgotOpen(false)}
      >
        <form onSubmit={handleResetPassword}>
          <p className="muted" style={{ marginTop: 0, fontSize: 12 }}>
            Updates the locally stored password hash for an existing demo user in LocalStorage (no
            email is sent).
          </p>
          <div className="form-group">
            <label className="form-label" htmlFor="reset-email">
              Account Email
            </label>
            <input
              id="reset-email"
              type="email"
              className="input"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reset-pass">
              New Password (min 6 characters)
            </label>
            <input
              id="reset-pass"
              type="password"
              className="input"
              value={resetNewPass}
              onChange={(e) => setResetNewPass(e.target.value)}
              required
            />
          </div>
          {resetMsg && (
            <div className="form-error" style={{ marginBottom: 10 }}>
              {resetMsg}
            </div>
          )}
          <div className="flex justify-between gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setForgotOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <KeyRound size={14} /> Update Demo Password
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
