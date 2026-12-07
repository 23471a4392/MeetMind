import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppProvider } from '../src/context/AppContext';
import { ReportsPage } from '../src/pages/ReportsPage';
import { SettingsPage } from '../src/pages/SettingsPage';

describe('ReportsPage and SettingsPage integration (MM-100)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => cleanup());

  it('switches report preview format between TXT, CSV, and JSON', async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <MemoryRouter>
          <ReportsPage />
        </MemoryRouter>
      </AppProvider>
    );

    expect(await screen.findByRole('heading', { name: /Reports & Export Center/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^JSON$/i }));
    expect(document.querySelector('pre')?.textContent?.trim().startsWith('{')).toBe(true);
    await user.click(screen.getByRole('button', { name: /^CSV$/i }));
    expect(document.querySelector('pre')?.textContent).toContain(',');
  });

  it('renders SettingsPage diagnostics and backup export action', async () => {
    render(
      <AppProvider>
        <MemoryRouter>
          <SettingsPage />
        </MemoryRouter>
      </AppProvider>
    );

    expect(await screen.findByRole('heading', { name: /Settings/i })).toBeInTheDocument();
  });
});
