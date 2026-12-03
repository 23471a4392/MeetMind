import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Save, Settings, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const { currentUser, db, updateProfile } = useApp();

  const [name, setName] = useState(currentUser?.name ?? '');
  const [role, setRole] = useState(currentUser?.role ?? '');
  const [department, setDepartment] = useState(currentUser?.department ?? '');

  if (!currentUser) {
    return (
      <div className="card">
        <div className="card-body">
          <p>Not signed in.</p>
          <Link to="/login" className="btn btn-primary btn-sm">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const assignedTasks = db.tasks.filter((t) => t.assignee === currentUser.name);
  const completedTasks = assignedTasks.filter((t) => t.status === 'Completed').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({ name, role, department });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Profile</h1>
          <p className="page-subtitle">Manage your display name, role, and department metadata.</p>
        </div>
        <Link to="/settings" className="btn btn-secondary btn-sm">
          <Settings size={14} /> Workspace Settings
        </Link>
      </div>

      <div className="grid grid-cols-3" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center' }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 10,
                background: 'var(--accent-primary)',
                color: 'var(--text-inverse)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                fontWeight: 700,
                marginBottom: 10,
              }}
            >
              {currentUser.avatarInitials}
            </div>
            <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>{currentUser.name}</h2>
            <div className="muted" style={{ fontSize: 12 }}>
              {currentUser.role} • {currentUser.department}
            </div>
            <div className="mono muted" style={{ fontSize: 11, marginTop: 4 }}>
              {currentUser.email}
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '14px 0' }} />
            <div className="grid grid-cols-2" style={{ gap: 8 }}>
              <div>
                <div className="muted" style={{ fontSize: 11 }}>Assigned Tasks</div>
                <strong>{assignedTasks.length}</strong>
              </div>
              <div>
                <div className="muted" style={{ fontSize: 11 }}>Completed</div>
                <strong style={{ color: 'var(--accent-emerald)' }}>{completedTasks}</strong>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ gridColumn: 'span 2' }}>
          <div className="card-header">
            <strong className="card-title">
              <User size={15} /> Edit Profile Details
            </strong>
          </div>
          <div className="card-body">
            <div className="notice-banner" style={{ marginBottom: 14 }}>
              <Info size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
              <span>
                Demo profile stored locally in browser LocalStorage. Email identifier is fixed for
                this demo session.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">
                Full Name *
              </label>
              <input
                id="prof-name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-role">
                  Role / Title
                </label>
                <input
                  id="prof-role"
                  className="input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-dept">
                  Department
                </label>
                <input
                  id="prof-dept"
                  className="input"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-sm">
              <Save size={14} /> Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
