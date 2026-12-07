import React from 'react';

interface SkeletonProps {
  lines?: number;
  height?: number;
  label?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  lines = 3,
  height = 14,
  label = 'Loading content',
}) => {
  return (
    <div role="status" aria-label={label} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {Array.from({ length: lines }, (_, idx) => (
        <div
          key={idx}
          style={{
            height,
            width: idx === lines - 1 ? '68%' : '100%',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-surface-alt)',
            border: '1px solid var(--border-subtle)',
          }}
        />
      ))}
    </div>
  );
};
