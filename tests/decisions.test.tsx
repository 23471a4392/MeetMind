import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { DecisionsPage } from '../src/pages/DecisionsPage';

describe('DecisionsPage component (MM-102)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('opens Log Decision dialog and filters decisions by status', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <MemoryRouter>
          <DecisionsPage />
        </MemoryRouter>
      </AppProvider>
    );

    expect(await screen.findByRole('heading', { name: /Decision Tracker/i })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/Filter decisions by status/i), 'Approved');
    await user.click(screen.getAllByRole('button', { name: /Log Decision/i })[0]);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });
});
