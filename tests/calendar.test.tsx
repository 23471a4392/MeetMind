import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { CalendarPage } from '../src/pages/CalendarPage';

describe('CalendarPage views (MM-99)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('switches cleanly between month, week, day, and agenda tabs', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <MemoryRouter>
          <CalendarPage />
        </MemoryRouter>
      </AppProvider>
    );

    expect(await screen.findByRole('heading', { name: /Calendar & Scheduling/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Week$/i }));
    await user.click(screen.getByRole('button', { name: /^Agenda$/i }));
    await user.click(screen.getByRole('button', { name: /^Day$/i }));
    expect(screen.getByRole('button', { name: /Export .ics/i })).toBeInTheDocument();
  });
});
