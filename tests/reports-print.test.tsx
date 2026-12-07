import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { ReportsPage } from '../src/pages/ReportsPage';

describe('ReportsPage print workflow (MM-92)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('triggers window.print when clicking Print Report', async () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    const user = userEvent.setup();

    render(
      <AppProvider>
        <MemoryRouter>
          <ReportsPage />
        </MemoryRouter>
      </AppProvider>
    );

    const btn = await screen.findByRole('button', { name: /Print Report/i });
    await user.click(btn);
    expect(printSpy).toHaveBeenCalledTimes(1);
  });
});
