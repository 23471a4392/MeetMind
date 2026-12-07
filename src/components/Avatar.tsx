import React from 'react';

interface AvatarProps {
  name: string;
  size?: number;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MM';
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

const WARM_TONES = ['#c65a35', '#2f6b4f', '#b18a48', '#8d4b32', '#6a5b40'];

export const Avatar: React.FC<AvatarProps> = ({ name, size = 28 }) => {
  const initials = getInitials(name);
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  const bg = WARM_TONES[hash % WARM_TONES.length];

  return (
    <span
      aria-label={name}
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(4, Math.round(size * 0.2)),
        background: bg,
        color: '#fffcf6',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: Math.max(10, Math.round(size * 0.38)),
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      {initials}
    </span>
  );
};
