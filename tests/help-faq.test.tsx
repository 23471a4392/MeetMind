import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { HelpPage } from '../src/pages/HelpPage';

describe('HelpPage interactive FAQ (MM-95)', () => {
  afterEach(() => cleanup());

  it('filters FAQ topics and toggles accordion items', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <HelpPage />
      </MemoryRouter>
    );

    const searchInput = screen.getByLabelText(/Search FAQ/i);
    await user.type(searchInput, 'Overdue');
    const qBtn = screen.getByRole('button', { name: /How are Overdue action items computed/i });
    expect(qBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(qBtn);
    expect(qBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/evaluated as Overdue/i)).toBeInTheDocument();
  });
});
