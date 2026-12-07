import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar, getInitials } from '../src/components/Avatar';

describe('Avatar component', () => {
  it('computes initials and renders accessible avatar badge', () => {
    expect(getInitials('Elena Vance')).toBe('EV');
    expect(getInitials('')).toBe('MM');

    render(<Avatar name="Marcus Chen" size={32} />);
    expect(screen.getByLabelText('Marcus Chen')).toHaveTextContent('MC');
  });
});
