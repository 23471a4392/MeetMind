import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info, Moon, Sun, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { evaluatePasswordStrength } from '../utils/security';

export const RegisterPage: React.FC = () => {
  const { register, preferences, toggleTheme } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Product Manager');
  const [department, setDepartment] = useState('Product');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const strength = evaluatePasswordStrength(password);
  const strengthColors = [
    'var(--accent-danger)',
    'var(--accent-danger)',
    'var(--accent-amber)',
    'var(--accent-emerald)',
    'var(--accent-emerald)',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const res = register({ name, email, password, role, department });
    if (!res.ok) {
      setError(res.error || 'Registration failed');
      return;
    }
    navigate('/dashboard');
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
      <div style={{ width: '100%', maxWidth: 460 }}>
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
            <h1 style={{ margin: 0, fontSize: 17 }}>Create Local Demo Account</h1>
            <span className="badge badge-neutral">Local Simulation</span>
          </div>
          <div className="card-body">
            <div className="notice-banner" style={{ marginBottom: 14 }}>
              <Info size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
              <span>
                Accounts are simulated locally in browser storage for demonstration only. Do not reuse
                real corporate passwords.
              </span>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-name">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-email">
                  Work Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@team.local"
                  required
                />
              </div>

              <div className="grid grid-cols-2" style={{ gap: 10 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-role">
                    Role
                  </label>
                  <input
                    id="reg-role"
                    className="input"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-dept">
                    Department
                  </label>
                  <input
                    id="reg-dept"
                    className="input"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    style={{ paddingRight: 36 }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                  />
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

                {password && (
                  <div style={{ marginTop: 6 }}>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: 4,
                        marginBottom: 4,
                      }}
                    >
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          style={{
                            height: 4,
                            borderRadius: 2,
                            background:
                              strength.score >= idx
                                ? strengthColors[strength.score]
                                : 'var(--border-subtle)',
                          }}
                        />
                      ))}
                    </div>
                    <span className="form-hint">
                      Strength: <strong>{strength.label}</strong>
                    </span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <div className="form-error" role="alert" style={{ marginBottom: 10 }}>
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                <UserPlus size={15} /> Create Account & Enter Workspace
              </button>
            </form>

            <p className="muted" style={{ textAlign: 'center', margin: '14px 0 0', fontSize: 12 }}>
              Already have a local account?{' '}
              <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
