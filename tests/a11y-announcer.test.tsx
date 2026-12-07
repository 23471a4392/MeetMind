import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ToastContainer } from '../src/components/ToastContainer';
import { AppProvider } from '../src/context/AppContext';
import { SearchPage } from '../src/pages/SearchPage';

describe('ARIA live status announcers (MM-89)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('mounts polite live region in ToastContainer and announces SearchPage result counts', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <MemoryRouter>
          <SearchPage />
          <ToastContainer />
        </MemoryRouter>
      </AppProvider>
    );

    const toastRegion = document.querySelector('.toast-container');
    expect(toastRegion).toHaveAttribute('aria-live', 'polite');

    const input = await screen.findByLabelText(/Global search input/i);
    await user.type(input, 'Northstar');
    const liveStatus = await screen.findByText(/matching results/i);
    expect(liveStatus).toHaveAttribute('aria-live', 'polite');
  });
});
