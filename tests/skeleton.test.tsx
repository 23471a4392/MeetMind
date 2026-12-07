import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Skeleton } from '../src/components/Skeleton';

describe('Skeleton component', () => {
  it('renders requested line count with accessible status role', () => {
    render(<Skeleton lines={4} label="Loading meetings" />);
    const container = screen.getByRole('status', { name: 'Loading meetings' });
    expect(container.children).toHaveLength(4);
  });
});
