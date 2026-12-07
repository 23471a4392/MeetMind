import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  meta?: string;
  icon?: LucideIcon;
  tone?: 'default' | 'emerald' | 'danger';
  testId?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  meta,
  icon: Icon,
  tone = 'default',
  testId,
}) => {
  const valueColor =
    tone === 'emerald'
      ? 'var(--accent-emerald)'
      : tone === 'danger'
        ? 'var(--accent-danger)'
        : undefined;

  return (
    <div className="stat-card">
      <div className="stat-label">
        <span>{label}</span>
        {Icon && <Icon size={15} />}
      </div>
      <div className="stat-value" data-testid={testId} style={{ color: valueColor }}>
        {value}
      </div>
      {meta && <div className="stat-meta">{meta}</div>}
    </div>
  );
};
