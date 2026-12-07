import { render, screen } from '@testing-library/react';
import { Users } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { StatCard } from '../src/components/StatCard';

describe('StatCard component', () => {
  it('renders label, value, and optional metadata', () => {
    render(
      <StatCard
        label="Total Meetings"
        value={16}
        meta="4 this week"
        icon={Users}
        testId="stat-meetings"
      />
    );
    expect(screen.getByText('Total Meetings')).toBeInTheDocument();
    expect(screen.getByTestId('stat-meetings')).toHaveTextContent('16');
    expect(screen.getByText('4 this week')).toBeInTheDocument();
  });
});
