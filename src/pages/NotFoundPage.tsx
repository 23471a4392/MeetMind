import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export const NotFoundPage: React.FC = () => (
  <div
    style={{
      minHeight: '70vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}
  >
    <div className="card" style={{ maxWidth: 440, width: '100%', textAlign: 'center' }}>
      <div className="card-body">
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            background: 'var(--accent-primary-soft)',
            color: 'var(--accent-primary)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
          }}
        >
          <Compass size={22} />
        </div>
        <h1 style={{ margin: '0 0 6px', fontSize: 22 }}>404 — Page Not Found</h1>
        <p className="muted" style={{ margin: '0 0 16px' }}>
          The workspace route you requested does not exist or may have moved.
        </p>
        <div className="flex items-center justify-between gap-2" style={{ justifyContent: 'center' }}>
          <Link to="/dashboard" className="btn btn-primary btn-sm">
            <ArrowLeft size={14} /> Return to Dashboard
          </Link>
          <Link to="/" className="btn btn-secondary btn-sm">
            Home
          </Link>
        </div>
      </div>
    </div>
  </div>
);
