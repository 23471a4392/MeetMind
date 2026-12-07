import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { SearchPage } from '../src/pages/SearchPage';

describe('SearchPage cross-entity search (MM-105)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('searches stored workspace records and switches category tabs', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <MemoryRouter>
          <SearchPage />
        </MemoryRouter>
      </AppProvider>
    );

    const input = await screen.findByLabelText(/Global search input/i);
    await user.type(input, 'Northstar');
    expect((await screen.findAllByText(/Northstar/i)).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /^Meetings$/i }));
    expect(screen.getByText(/matching results/i)).toBeInTheDocument();
  });
});
