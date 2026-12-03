import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon: Icon, title, description, action }) => (
  <div
    className="card"
    style={{
      padding: '32px 20px',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 8,
    }}
  >
    <div
      style={{
        width: 40,
        height: 40,
        borderRadius: 8,
        background: 'var(--bg-surface-alt)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--accent-primary)',
      }}
    >
      <Icon size={20} />
    </div>
    <strong style={{ fontSize: 14 }}>{title}</strong>
    <p className="muted" style={{ margin: 0, maxWidth: 420, fontSize: 13 }}>
      {description}
    </p>
    {action && <div style={{ marginTop: 8 }}>{action}</div>}
  </div>
);
