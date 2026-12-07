import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { ReportsPage } from '../src/pages/ReportsPage';

describe('ReportsPage meeting selector sync (MM-93)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('auto-selects a documented meeting and displays linked record counts', async () => {
    render(
      <AppProvider>
        <MemoryRouter>
          <ReportsPage />
        </MemoryRouter>
      </AppProvider>
    );

    const badge = await screen.findByTestId('report-linked-counts');
    expect(badge.textContent).toMatch(/Linked records:/i);
  });
});
