import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { LandingPage } from '../src/pages/LandingPage';

describe('LandingPage live metrics & shortcuts modal (MM-94)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('shows live counts and opens Keyboard Shortcuts modal', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <MemoryRouter>
          <LandingPage />
        </MemoryRouter>
      </AppProvider>
    );

    expect(await screen.findByTestId('landing-meeting-count')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Shortcuts/i }));
    expect(await screen.findByRole('dialog', { name: /Keyboard Shortcuts/i })).toBeInTheDocument();
  });
});
